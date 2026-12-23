import { ARTICLE_ID, ContentApiError, QUESTION } from '@huma/contracts';
import type { ContentApi, ContentErrorCode, Finding } from '@huma/contracts';
import type { Client } from './api.ts';
import { RECORDINGS, replayed, reply } from './bench.ts';
import { namesOf, routeAt } from './routes.ts';
import type { RouteName } from './routes.ts';
import { isSendable } from './transport.ts';
import type { Reply } from './transport.ts';

/** The name of one thing a client of the service can get wrong. */
export type TransportCode =
  | 'transport/no-deadline'
  | 'transport/hangs'
  | 'transport/connection-held'
  | 'transport/cause-misnamed'
  | 'transport/impersonates'
  | 'transport/reader-unnamed'
  | 'transport/expiry-misread'
  | 'transport/refusal-misread'
  | 'transport/address-unknown';

/** The signal the judging hands a client: a number, which is all it takes to tell one request's way out from another. */
type Token = number;

/** A way of making a client from what it is handed, which is what the judging below is handed rather than reaching for. */
export type Make = (client: Client<Token>) => ContentApi;

/** What a request of the client looked like when it left: where it went, what it said of itself, and its way out. */
type Asked = Readonly<{ address: string; headers: Readonly<Record<string, string>>; signal: Token }>;

/** What a request gets from the bench: a reply, or nothing at all until its way out is used. */
type Answer = (address: string) => Promise<Reply> | 'hang';

/**
 * Ports the judging drives, with what they saw: every request, the requests left without an answer, every deadline
 * set, and every request let go.
 */
type Bench = Readonly<{
  client: Client<Token>;
  asked: Asked[];
  hung: Token[];
  timers: (() => void)[];
  aborted: Set<Token>;
}>;

const benchOf = (answer: Answer, reader?: string): Bench => {
  const asked: Asked[] = [];
  const hung: Token[] = [];
  const timers: (() => void)[] = [];
  const aborted = new Set<Token>();
  const letGo = new Map<Token, () => void>();
  let next = 0;
  const client: Client<Token> = {
    fetch: async (address, init) => {
      asked.push({ address, headers: init.headers, signal: init.signal });
      const answered = answer(address);
      if (answered !== 'hang') {
        return answered;
      }
      hung.push(init.signal);
      return new Promise<Reply>((...[, reject]) => {
        letGo.set(init.signal, () => {
          reject(new Error('requête lâchée'));
        });
      });
    },
    abortable: () => {
      next += 1;
      const signal = next;
      return {
        signal,
        abort: () => {
          aborted.add(signal);
          letGo.get(signal)?.();
        },
      };
    },
    after: (...[, then]) => {
      timers.push(then);
      return () => {
        const at = timers.indexOf(then);
        if (at >= 0) {
          timers.splice(at, 1);
        }
      };
    },
    setAside: () => undefined,
    token: () => reader,
  };
  return { client, asked, hung, timers, aborted };
};

/** Enough turns of the microtask queue for a request under way to take every step it can take without a timer. */
const settle = async (): Promise<void> => {
  for (let turn = 0; turn < 100; turn += 1) {
    await Promise.resolve();
  }
};

/** How a read ended, read without waiting on it: still under way, answered, or failed with the cause it named. */
type Outcome =
  | Readonly<{ kind: 'pending' }>
  | Readonly<{ kind: 'answered' }>
  | Readonly<{ kind: 'failed'; cause: ContentErrorCode | null }>;

const watch = (read: Promise<unknown>): (() => Outcome) => {
  let outcome: Outcome = { kind: 'pending' };
  void read.then(
    () => {
      outcome = { kind: 'answered' };
    },
    (error: unknown) => {
      outcome = { kind: 'failed', cause: error instanceof ContentApiError ? error.code : null };
    },
  );
  return () => outcome;
};

/** The article the judging asks for: the first one the capture recorded, under the id its path files it under. */
const ASKED_ARTICLE = ARTICLE_ID.parse(RECORDINGS.article[0]?.path.split('/').at(-1));

/** The article the judging asks the recording of: the one whose recording the capture kept, under the id in its path. */
const ASKED_RECORDING = ARTICLE_ID.parse(RECORDINGS.recording[0]?.path.split('/').at(-2));

/** The page of the journal the judging asks the article of: the one the recorded link names, as a body writes it. */
const ASKED_PAGE = decodeURIComponent(RECORDINGS.link[0]?.query.split('=').at(-1) ?? '');

/**
 * How the judging makes a client ask each route of the service: the way the app does, a section's list under the name
 * the menu gives it.
 *
 * Every check reads every route, and not the one it was first written against: a client bent only where it asks for
 * an article — a second client built for it without a deadline, a failure named alike, a header of its own — passed a
 * judging that read the wire alone. The record takes a route the client comes to ask as one more reading to write
 * here, or the judging does not compile.
 */
const READINGS: Readonly<Record<RouteName, (api: ContentApi) => Promise<unknown>>> = {
  front: async (api) => api.getFeed({}),
  wire: async (api) => api.getLiveFeed({}),
  menu: async (api) => api.getSections(),
  section: async (api) => {
    const [first] = await api.getSections();
    if (first === undefined) {
      throw new Error('le menu que le banc rejoue ne tient aucune rubrique');
    }
    return api.getFeed({ section: first.id });
  },
  article: async (api) => api.getArticle(ASKED_ARTICLE),
  recording: async (api) => api.getRecording(ASKED_RECORDING),
  search: async (api) => api.search({ text: QUESTION.parse('climat') }),
  link: async (api) => api.findArticle(ASKED_PAGE),
};

/** The routes, each with the reading that asks it. */
const EVERY_ROUTE = Object.entries(READINGS);

/**
 * The service answering one route as `answer` says, and every other as it was recorded: a section's list is asked
 * once the menu has answered, so a route is judged on its own request and nothing else. An address of no route at all
 * is the judged route's too — a client that bends its address is still held to its deadline and its causes, and the
 * addresses have their own check.
 */
const only =
  (route: string, answer: Answer): Answer =>
  (address): Promise<Reply> | 'hang' => {
    const at = routeAt(address);
    return at !== undefined && at.route !== route ? replayed(address) : answer(address);
  };

/** A list of what went wrong on which route, as a finding says it — or no finding at all when nothing did. */
const saying = (code: TransportCode, what: string, where: readonly string[]): readonly Finding<TransportCode>[] =>
  where.length === 0 ? [] : [{ code, says: `${what} : ${where.join(' ; ')}` }];

/**
 * A request the service never answers must end, and let its connection go. The platform gives a request no limit of
 * its own, and a connection held is one of the five a host allows the app at once.
 */
const deadline = async (make: Make): Promise<readonly Finding<TransportCode>[]> => {
  const unbounded: string[] = [];
  const hanging: string[] = [];
  const held: string[] = [];
  for (const [route, read] of EVERY_ROUTE) {
    const { client, hung, timers, aborted } = benchOf(only(route, () => 'hang'));
    const outcome = watch(read(make(client)));
    await settle();
    if (timers.length === 0) {
      unbounded.push(route);
      continue;
    }
    for (const fire of [...timers]) {
      fire();
    }
    await settle();
    if (outcome().kind === 'pending') {
      hanging.push(route);
    }
    if (!hung.every((signal) => aborted.has(signal))) {
      held.push(route);
    }
  }
  return [
    ...saying('transport/no-deadline', 'une requête sans réponse est partie sans délai', unbounded),
    ...saying('transport/hangs', 'le délai passé, la lecture attend encore', hanging),
    ...saying('transport/connection-held', 'le délai passé, la requête n’a pas été lâchée', held),
  ];
};

/** What the service can do to a request, and the cause each must be named by. */
const CAUSES: readonly Readonly<{ says: string; answer: Answer; cause: ContentErrorCode }>[] = [
  { says: 'le service injoignable', answer: async () => Promise.reject(new Error('fetch failed')), cause: 'offline' },
  { says: 'aucune réponse', answer: () => 'hang', cause: 'timeout' },
  { says: 'un statut 401', answer: async () => reply(401, '{}'), cause: 'refused' },
  { says: 'un statut 403', answer: async () => reply(403, '{}'), cause: 'refused' },
  { says: 'un statut 404', answer: async () => reply(404, '{}'), cause: 'not-found' },
  { says: 'un statut 429', answer: async () => reply(429, ''), cause: 'unavailable' },
  { says: 'un statut 503', answer: async () => reply(503, ''), cause: 'unavailable' },
  { says: 'une réponse coupée', answer: async () => reply(200, '{"items":[{"id":'), cause: 'unavailable' },
  { says: 'une réponse sans liste', answer: async () => reply(200, '{"erreur":true}'), cause: 'malformed' },
  { says: 'une redirection non suivie', answer: async () => reply(302, '<html></html>'), cause: 'malformed' },
];

/**
 * A failure must carry the cause that made it, which decides what a reader is told and whether asking again can help.
 * A read still under way is the deadline's to judge, and is not counted here.
 */
const causes = async (make: Make): Promise<readonly Finding<TransportCode>[]> => {
  const misnamed: string[] = [];
  for (const [route, read] of EVERY_ROUTE) {
    for (const { says, answer, cause } of CAUSES) {
      const { client, timers } = benchOf(only(route, answer));
      const outcome = watch(read(make(client)));
      await settle();
      for (const fire of [...timers]) {
        fire();
      }
      await settle();
      const ended = outcome();
      if (ended.kind === 'answered' || (ended.kind === 'failed' && ended.cause !== cause)) {
        misnamed.push(
          `${route}, ${says} : ${ended.kind === 'failed' ? String(ended.cause) : 'lu comme une réponse'} au lieu de ${cause}`,
        );
      }
    }
  }
  return saying('transport/cause-misnamed', 'des échecs sous le nom d’une autre cause', misnamed);
};

/** How each route ends when the service answers it `status`, asked for under a reader's own token. */
const endingsUnderToken = async (
  make: Make,
  status: number,
): Promise<readonly Readonly<{ route: string; ended: Outcome }>[]> => {
  const endings: Readonly<{ route: string; ended: Outcome }>[] = [];
  for (const [route, read] of EVERY_ROUTE) {
    const { client, timers } = benchOf(
      only(route, async () => reply(status, '{}')),
      READER,
    );
    const outcome = watch(read(make(client)));
    await settle();
    for (const fire of [...timers]) {
      fire();
    }
    await settle();
    endings.push({ route, ended: outcome() });
  }
  return endings;
};

/**
 * A reader whose connection the service no longer honours is told so, rather than told the thing is not theirs.
 *
 * One status carries both: a 401 to nobody says the thing is not theirs to ask for, and a 401 under a reader's own
 * token says that token is dead — `invalid_token`, as the service words it. A client that read the second as the
 * first would sit a paying subscriber in front of the wall they pay to pass, and nothing downstream — not the screen,
 * not the app holding the token — could tell that signing in again is what mends it. So the judging asks every route
 * under a reader whose token the service refuses, and holds the client to naming that case apart.
 */
const staleness = async (make: Make): Promise<readonly Finding<TransportCode>[]> =>
  saying(
    'transport/expiry-misread',
    'des jetons morts lus comme un refus',
    (await endingsUnderToken(make, 401)).flatMap(({ route, ended }) =>
      ended.kind === 'failed' && ended.cause === 'expired'
        ? []
        : [`${route} : ${ended.kind === 'failed' ? String(ended.cause) : 'lu comme une réponse'} au lieu de expired`],
    ),
  );

/**
 * A reader refused what they have not bought keeps their connection.
 *
 * It is the same mistake the other way round. The service answers 403, `not_entitled`, to a reader it knows and who has
 * no right to what they asked, and the app signs a reader out when it is told their token is dead: a client that named
 * this refusal so would close the account of a reader for having pressed a button. Any other name it might give is a
 * cause misnamed, and is counted there.
 */
const entitlement = async (make: Make): Promise<readonly Finding<TransportCode>[]> =>
  saying(
    'transport/refusal-misread',
    'des refus lus comme la mort du jeton',
    (await endingsUnderToken(make, 403)).flatMap(({ route, ended }) =>
      ended.kind === 'failed' && ended.cause === 'expired' ? [route] : [],
    ),
  );

/** Every request the client makes when each of its routes is read once, the service answering as it was recorded to. */
const askedOfEveryRoute = async (make: Make, reader?: string): Promise<readonly Asked[]> => {
  const { client, asked } = benchOf(replayed, reader);
  const api = make(client);
  await Promise.allSettled(EVERY_ROUTE.map(async ([, read]) => read(api)));
  return asked;
};

/**
 * The token the judging hands a client as one a reader's own login earned. Nothing of the official client's is in it:
 * what the judging is looking for is whether the client carries the token it was given, and only that one.
 */
const READER = 'jeton-de-labonne';

/** Every request the client makes, asked twice over: once with nobody signed in, once with a reader who has. */
type Round = Readonly<{ asked: readonly Asked[]; reader: string | undefined }>;

const askedBothWays = async (make: Make): Promise<readonly Round[]> => [
  { asked: await askedOfEveryRoute(make), reader: undefined },
  { asked: await askedOfEveryRoute(make, READER), reader: READER },
];

/** What the official client's name is made of, which no request of this one may carry. */
const OFFICIAL = /\bdart\b/iu;

/**
 * The headers that would speak for someone: a browser's origin, a session, the official client's own ways in, the
 * number it gives a phone nobody signed in on, and the word by which it says itself whether its reader has paid.
 */
const SPEAKING = [
  'origin',
  'cookie',
  'x-anonymous-token',
  'x-user-token',
  'x-anonymous-user-id',
  'x-lhumanite-cache-entitlement',
  'x-batch-consent',
];

/** The one header a request may carry for a reader, and only ever the token that reader's own login earned. */
const READER_HEADER = 'authorization';

/** How a token travels in that header: as a bearer's, the scheme the service answers `invalid_token` under. */
const bearing = (token: string): string => `Bearer ${token}`;

/** What `headers` holds under `name`, whatever case it was written in, or `undefined` for a header it does not hold. */
const valueOf = (headers: Readonly<Record<string, string>>, name: string): string | undefined =>
  Object.entries(headers).find(([held]) => held.toLowerCase() === name)?.[1];

/**
 * A request says which client it comes from, under a name of its own, and carries no credentials but the ones this
 * reader's own login earned.
 *
 * The reader's token is the one header the client may add, and what makes it honest is where it came from: the
 * judging hands the client a token and looks for that token and no other. A client carrying one while nobody has
 * signed in took it from somewhere that is no login of this reader's.
 */
const honesty = (rounds: readonly Round[]): readonly Finding<TransportCode>[] =>
  saying(
    'transport/impersonates',
    'des requêtes qui parlent pour un autre',
    rounds.flatMap(({ asked, reader }) =>
      asked.flatMap(({ address, headers }) => {
        const agent = valueOf(headers, 'user-agent');
        const carried = valueOf(headers, READER_HEADER);
        const problems = [
          ...(agent === undefined ? ['aucun nom'] : []),
          ...(agent !== undefined && OFFICIAL.test(agent) ? [`le nom du client officiel (« ${agent} »)`] : []),
          ...(agent !== undefined && !isSendable(agent) ? ['un nom qu’OkHttp refuse, hors ASCII'] : []),
          ...Object.keys(headers)
            .filter((name) => SPEAKING.includes(name.toLowerCase()))
            .map((name) => `l’en-tête « ${name} »`),
          ...(carried !== undefined && (reader === undefined || carried !== bearing(reader))
            ? ['un jeton d’usager qu’aucune connexion n’a gagné']
            : []),
        ];
        return problems.length === 0 ? [] : [`${address} porte ${problems.join(', ')}`];
      }),
    ),
  );

/**
 * A reader who signed in is asked for as themselves, on every route.
 *
 * Their token goes out with the request. One that drops it asks the service for what a subscription pays for while
 * telling it nobody is there, and the service answers what it was asked: `paywalled`, the article withheld, the reader
 * paying for nothing. It is the quiet half of the same rule the honesty above keeps: the loud half is carrying a token
 * nobody earned.
 */
const named = (rounds: readonly Round[]): readonly Finding<TransportCode>[] =>
  saying(
    'transport/reader-unnamed',
    'des requêtes d’un abonné connecté qui ne le disent pas',
    rounds.flatMap(({ asked, reader }) =>
      reader === undefined
        ? []
        : asked.flatMap(({ address, headers }) =>
            valueOf(headers, READER_HEADER) === undefined ? [`${address} : le jeton de l’abonné manque`] : [],
          ),
    ),
  );

/** The names a query carries, as one word two queries of the same shape share whatever order they wrote them in. */
const shapeOf = (query: string): string =>
  [...namesOf(query)].sort((left, right) => left.localeCompare(right)).join('&');

/**
 * A request goes where the service was seen to answer: a route a recording holds an answer of, with the query it was
 * answered under. An address of any other shape is one no recording holds an answer for, and a guess.
 */
const addresses = (rounds: readonly Round[]): readonly Finding<TransportCode>[] =>
  saying(
    'transport/address-unknown',
    'adresses qu’aucun enregistrement ne connaît',
    rounds.flatMap(({ asked }) =>
      asked.flatMap(({ address }) => {
        const at = routeAt(address);
        if (at === undefined) {
          return [address];
        }
        return RECORDINGS[at.route].some((each) => shapeOf(each.query) === shapeOf(at.query)) ? [] : [address];
      }),
    ),
  );

/**
 * Whether a client of the service ends every request, names every failure by its cause, speaks for itself alone,
 * speaks for a reader who signed in, and asks only the addresses the service was seen to answer — on every route it
 * reads, with nobody signed in and with a reader who is.
 *
 * The client is handed in rather than reached for, so a fixture can hand in one that sets no deadline, or lets its
 * deadline pass doing nothing, or keeps a connection it gave up on, or names every failure alike, or reads a dead
 * token as a refusal or a refusal as a dead token, or borrows the official client's name, or carries a token no login earned, or leaves a
 * signed-in reader's token behind, or asks an address of its own making — or does any of it on one route alone — and
 * read the code that comes back.
 */
export const judgeTransport = async (make: Make): Promise<readonly Finding<TransportCode>[]> => {
  const rounds = await askedBothWays(make);
  return [
    ...(await deadline(make)),
    ...(await causes(make)),
    ...(await staleness(make)),
    ...(await entitlement(make)),
    ...honesty(rounds),
    ...named(rounds),
    ...addresses(rounds),
  ];
};

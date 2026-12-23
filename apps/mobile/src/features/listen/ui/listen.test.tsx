import { ContentApiError } from '@huma/contracts';
import type { Article, Recording } from '@huma/contracts';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, screen } from '@testing-library/react-native';
import { content } from '#api';
import { t } from '#i18n';
import { firstArticle, renderWithCache } from '#lib/testing';
import { listening, useListening } from '../model/store';
import { ListenArticle, ListeningAccessory, ListeningCapsule, ListeningPlayer } from './listen';

const getRecording = jest.spyOn(content, 'getRecording');

beforeEach(() => {
  // The journal is still answering, unless a test says what it answers.
  getRecording.mockReturnValue(new Promise<Recording>(() => undefined));
});

afterEach(async () => {
  await act(() => {
    listening.stop();
  });
});

/** An article of the corpus, which records none, with the length the journal gives of one it recorded. */
const recorded = async (): Promise<Article> => ({
  ...(await firstArticle(content, 'un article ouvert', (each) => each.body.kind === 'open')),
  audioSeconds: 482,
});

describe('article audio interface', () => {
  it('offers the recording with its length, and keeps the article in the mini-player when collapsed', async () => {
    const article = await recorded();
    await renderWithCache(
      <>
        <ListenArticle article={article} />
        <ListeningPlayer />
      </>,
    );
    expect(screen.getByText(t('listen.length', { minutes: 8 }))).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: t('listen.action') }));
    expect(getRecording).toHaveBeenLastCalledWith(article.id);
    expect(screen.getByText(t('listen.time', { minutes: 8, seconds: '02' }))).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: t('listen.collapse') }));
    expect(screen.queryByText(t('listen.continue'))).toBeNull();
    expect(screen.getByRole('button', { name: t('listen.open') })).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: t('listen.close') }));
    expect(screen.queryByRole('button', { name: t('listen.open') })).toBeNull();
  });
  it('offers nothing for an article the journal did not record, nor for one it keeps from this reader', async () => {
    const withheld = await firstArticle(content, 'un corps retenu', (each) => each.body.kind === 'withheld');
    await renderWithCache(
      <>
        <ListenArticle article={{ ...(await recorded()), audioSeconds: undefined }} />
        <ListenArticle article={{ ...withheld, audioSeconds: 482 }} />
      </>,
    );
    expect(screen.queryByRole('button', { name: t('listen.action') })).toBeNull();
  });
  it('tells a reader without a subscription why nothing plays, and offers no other try', async () => {
    getRecording.mockRejectedValue(new ContentApiError('refused', 'réservé aux abonnés'));
    await renderWithCache(<ListeningPlayer />);
    await hear(true);
    expect(await screen.findByText(t('listen.refused.message'))).toBeTruthy();
    expect(screen.queryByRole('button', { name: t('listen.retry') })).toBeNull();
  });
  it('offers another try of a recording that did not come', async () => {
    getRecording.mockRejectedValue(new ContentApiError('offline', 'hors ligne'));
    await renderWithCache(<ListeningPlayer />);
    await hear(true);
    expect(await screen.findByText(t('listen.unavailable.message'))).toBeTruthy();
    const asked = getRecording.mock.calls.length;
    await fireEvent.press(screen.getByRole('button', { name: t('listen.retry') }));
    expect(getRecording).toHaveBeenCalledTimes(asked + 1);
  });
  it('rides the tab bar with the title, the pause and the stop, once something is listened to', async () => {
    await renderWithCache(<ListeningAccessory inline={false} />);
    expect(screen.queryByRole('button', { name: t('listen.open') })).toBeNull();
    const article = await hear();
    expect(screen.getByText(article.title)).toBeTruthy();
    expect(screen.getByRole('button', { name: t('listen.close') })).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: t('listen.open') }));
    expect(useListening.getState().expanded).toBe(true);
  });
  it('keeps only the title and the pause when the bar is tucked away and the player sits inside it', async () => {
    await renderWithCache(<ListeningAccessory inline />);
    const article = await hear();
    expect(screen.getByText(article.title)).toBeTruthy();
    expect(screen.getByRole('button', { name: t('listen.pause') })).toBeTruthy();
    expect(screen.queryByRole('button', { name: t('listen.close') })).toBeNull();
  });
  it('floats over an article that covers the bar with the same title, pause and stop the bar carried', async () => {
    await renderWithCache(<ListeningCapsule />);
    expect(screen.queryByRole('button', { name: t('listen.open') })).toBeNull();
    const article = await hear();
    expect(screen.getByRole('button', { name: t('listen.open'), value: { text: article.title } })).toBeTruthy();
    expect(screen.getByRole('button', { name: t('listen.pause') })).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: t('listen.open') }));
    expect(useListening.getState().expanded).toBe(true);
    await act(() => {
      listening.expand(false);
    });
    await fireEvent.press(screen.getByRole('button', { name: t('listen.close') }));
    expect(screen.queryByRole('button', { name: t('listen.open') })).toBeNull();
  });
});

const hear = async (expanded = false): Promise<Article> => {
  const article = await recorded();
  await act(() => {
    listening.select(article);
    listening.expand(expanded);
  });
  return article;
};

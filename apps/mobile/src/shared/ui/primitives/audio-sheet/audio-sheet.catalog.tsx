import { SIZES, SPACING } from '@huma/design-tokens';
import type { ReactNode } from 'react';
import { Text, View } from 'react-native';
import type { CatalogEntry } from '../../../lib/catalogue';
import { asDisplayText } from '../../../lib/display-text';
import { createStyles } from '../../../lib/styles';
import { AudioCapsule, AudioDock } from './audio-sheet';

const useStyles = createStyles(() => ({
  stack: { gap: SPACING.lg },
  // The capsule is laid over the foot of what holds it and takes no room of its own: a stage tall enough for it, with
  // words under it, so that the glass has something to pass over.
  stage: { height: SIZES.thumbnail },
}));

/** The strip and the capsule, one above the other: the player docked under a screen, and floating over one. */
function AudioDemo(): ReactNode {
  const styles = useStyles();
  return (
    <View style={styles.stack}>
      <AudioDock>
        <Text>{asDisplayText('La lecture vous accompagne.')}</Text>
      </AudioDock>
      <View style={styles.stage}>
        <Text>{asDisplayText('Le texte de l’article passe sous le lecteur, qui flotte au-dessus de lui.')}</Text>
        <AudioCapsule>
          <Text>{asDisplayText('La lecture vous accompagne, au-dessus de l’article.')}</Text>
        </AudioCapsule>
      </View>
    </View>
  );
}

export const catalog: CatalogEntry = {
  name: asDisplayText('Audio · zone du mini-lecteur'),
  render: () => <AudioDemo />,
};

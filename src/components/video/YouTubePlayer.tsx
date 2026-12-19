/**
 * Noirly Gym's own native video view (android/app/src/main/java/com/noirly/gym/video and
 * ios/RepLog/NoirlyYouTubeView.swift). It shows YouTube's official embed player in a native web
 * view; there is no third-party player library and the app never touches the video stream.
 */
import React from 'react';
import {
  requireNativeComponent,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';

type NativeProps = { videoId: string; style?: StyleProp<ViewStyle> };

const NativeYouTubeView = requireNativeComponent<NativeProps>('NoirlyYouTubeView');

/** A 16:9 player for one YouTube video, with the Noirly card corners. */
export function YouTubePlayer({ videoId, testID }: { videoId: string; testID?: string }) {
  const { colors, radius } = useTheme();
  return (
    <View
      testID={testID}
      style={[
        styles.frame,
        { borderRadius: radius.lg, borderColor: colors.border, backgroundColor: '#000' },
      ]}
    >
      <NativeYouTubeView videoId={videoId} style={StyleSheet.absoluteFill} />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    width: '100%',
    aspectRatio: 16 / 9,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
  },
});

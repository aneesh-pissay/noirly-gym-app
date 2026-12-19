#import <React/RCTViewManager.h>
#import "RepLog-Swift.h"

/// Exposes NoirlyYouTubeView to JavaScript as `NoirlyYouTubeView`.
@interface NoirlyYouTubeViewManager : RCTViewManager
@end

@implementation NoirlyYouTubeViewManager

RCT_EXPORT_MODULE()

- (UIView *)view
{
  return [NoirlyYouTubeView new];
}

RCT_EXPORT_VIEW_PROPERTY(videoId, NSString)

@end

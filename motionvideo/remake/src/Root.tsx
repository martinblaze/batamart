import React from 'react'
import { Composition } from 'remotion'
import { Promo } from './Promo'

// Same spec as the reference video: 1024x576, 30 fps, 623 frames (20.77 s).
export const Root: React.FC = () => (
  <Composition
    id="Promo"
    component={Promo}
    width={1024}
    height={576}
    fps={30}
    durationInFrames={623}
  />
)

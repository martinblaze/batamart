import React from 'react'
import { Composition } from 'remotion'
import { Promo } from './Promo'
// @ts-ignore
import { DUR, FPS, W, H } from './timeline.js'

export const Root: React.FC = () => <Composition id="Tutorial" component={Promo} width={W} height={H} fps={FPS} durationInFrames={DUR} />

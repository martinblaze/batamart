import 'package:flutter/material.dart';
import 'package:flutter_animate/flutter_animate.dart';

import '../../../core/motion/motion.dart';
import '../../../core/theme/app_palette.dart';
import '../../../core/theme/app_spacing.dart';
import '../../../core/theme/app_typography.dart';
import '../../../core/widgets/editorial.dart';

class SplashScreen extends StatefulWidget {
  const SplashScreen({super.key});

  @override
  State<SplashScreen> createState() => _SplashScreenState();
}

class _SplashScreenState extends State<SplashScreen>
    with SingleTickerProviderStateMixin {
  late final AnimationController _pulseController;

  @override
  void initState() {
    super.initState();
    _pulseController = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 2400),
    )..repeat(reverse: true);
  }

  @override
  void dispose() {
    _pulseController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final p = context.palette;

    return Scaffold(
      backgroundColor: p.page,
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(AppSpacing.xl),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Spacer(flex: 2),

              // ── BataMart logo with entrance animation ──
              Image.asset(
                'assets/branding/batamart_icon.png',
                width: 64,
                height: 64,
              )
                  .animate()
                  .fadeIn(duration: Motion.base, curve: Motion.ease)
                  .scaleXY(
                    begin: 0.8,
                    end: 1,
                    duration: Motion.base,
                    curve: Motion.spring,
                  ),

              const SizedBox(height: AppSpacing.xl),

              // ── Tagline with staggered entrance ──
              Text.rich(
                TextSpan(
                  text: 'Everything you need,',
                  style: AppTypography.display(size: 34, color: p.ink),
                  children: [
                    TextSpan(
                      text: ' delivered',
                      style: AppTypography.serif(size: 36, color: p.ink),
                    ),
                    TextSpan(
                      text: '.',
                      style: AppTypography.display(size: 34, color: p.ink),
                    ),
                  ],
                ),
              ).animate().fadeIn(
                    delay: const Duration(milliseconds: 200),
                    duration: Motion.base,
                    curve: Motion.ease,
                  ).slideY(
                    begin: 0.1,
                    end: 0,
                    delay: const Duration(milliseconds: 200),
                    duration: Motion.base,
                    curve: Motion.ease,
                  ),

              const SizedBox(height: AppSpacing.lg),

              Text(
                'The campus marketplace, in your pocket.',
                style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                  color: p.inkSecondary,
                ),
              ).animate().fadeIn(
                    delay: const Duration(milliseconds: 400),
                    duration: Motion.base,
                    curve: Motion.ease,
                  ),

              const SizedBox(height: AppSpacing.xxl),

              // ── SUG Partnership badge with motion ──
              Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Image.asset(
                    'assets/branding/sug_partnership.png',
                    height: 44,
                    fit: BoxFit.contain,
                  ),
                  const SizedBox(height: AppSpacing.sm),
                  Text(
                    'OFFICIAL PARTNER OF UNIZIK SUG',
                    style: AppTypography.mono(size: 9, color: p.inkSecondary)
                        .copyWith(letterSpacing: 1.6),
                  ),
                ],
              )
                  .animate()
                  .fadeIn(
                    delay: const Duration(milliseconds: 600),
                    duration: Motion.slow,
                    curve: Motion.ease,
                  )
                  .slideY(
                    begin: 0.15,
                    end: 0,
                    delay: const Duration(milliseconds: 600),
                    duration: Motion.slow,
                    curve: Motion.ease,
                  )
                  .then()
                  .shimmer(
                    delay: const Duration(milliseconds: 400),
                    duration: const Duration(milliseconds: 1200),
                    color: p.ink.withOpacity(0.04),
                  ),

              const Spacer(flex: 3),

              const Eyebrow('Loading'),
              const SizedBox(height: AppSpacing.md),
              SizedBox(
                height: 2,
                child: LinearProgressIndicator(
                  backgroundColor: p.hairline,
                  color: p.ink,
                ),
              ).animate().fadeIn(
                    delay: const Duration(milliseconds: 800),
                    duration: Motion.base,
                    curve: Motion.ease,
                  ),
            ],
          ),
        ),
      ),
    );
  }
}

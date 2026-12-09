import { LinearGradient } from "expo-linear-gradient";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Heart,
  Sparkles,
  Sun,
} from "lucide-react-native";
import React, { useEffect, useState } from "react";
import { Modal, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  ONBOARDING_SLIDES,
  OnboardingIconKind,
} from "../../constants/onboarding-slides";
import { FONT_FAMILY } from "../../constants/theme";
import { getInviteRewardState } from "../../services/invite-service";
import { useBibleReaderStore } from "../../store/bible-reader-store";
import { InviteCodeRedeemBox } from "../invite/InviteCodeRedeemBox";
import { AppButton } from "../ui/AppButton";
import { AppPressable } from "../ui/AppPressable";
import { BrandLogo } from "../ui/BrandLogo";
import { useTheme } from "../ui/ThemeContext";

interface WelcomeSplashGuideProps {
  visible: boolean;
  onComplete: () => void;
  /** True khi người dùng mở xem lại từ mục Cá nhân */
  isReplay?: boolean;
}

function SlideMedallion({ icon }: { icon: OnboardingIconKind }) {
  if (icon === "brand") {
    return (
      <View style={styles.brandShadow}>
        <BrandLogo size={116} variant="medallion" />
      </View>
    );
  }

  const IconComp =
    icon === "scripture" ? BookOpen : icon === "heart" ? Heart : Sun;

  return (
    <View style={styles.iconMedallionOuter}>
      <LinearGradient
        colors={["#192569", "#0a113d", "#050824"]}
        start={{ x: 0.25, y: 0.1 }}
        end={{ x: 0.85, y: 0.95 }}
        style={styles.iconMedallionInner}
      >
        <View style={styles.iconMedallionRing} />
        <IconComp size={38} color="#f5d585" strokeWidth={1.7} />
      </LinearGradient>
    </View>
  );
}

export function WelcomeSplashGuide({
  visible,
  onComplete,
  isReplay = false,
}: WelcomeSplashGuideProps) {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const bumpDomain = useBibleReaderStore((s) => s.bumpDomain);
  const [stepIndex, setStepIndex] = useState(0);
  const [redeemedCode, setRedeemedCode] = useState<string | null>(null);

  useEffect(() => {
    if (!visible) return;
    let active = true;
    getInviteRewardState()
      .then((state) => {
        if (active) setRedeemedCode(state.redeemedInviteCode);
      })
      .catch(() => {
        // Không chặn onboarding nếu chưa tải được trạng thái mã mời
      });
    return () => {
      active = false;
    };
  }, [visible]);

  const slide = ONBOARDING_SLIDES[stepIndex] ?? ONBOARDING_SLIDES[0];
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === ONBOARDING_SLIDES.length - 1;

  const handleFinish = () => {
    setStepIndex(0);
    onComplete();
  };

  const handleNext = () => {
    if (isLast) {
      handleFinish();
      return;
    }
    setStepIndex((prev) => Math.min(ONBOARDING_SLIDES.length - 1, prev + 1));
  };

  const handlePrev = () => {
    setStepIndex((prev) => Math.max(0, prev - 1));
  };

  const bgGradient: [string, string, string] = theme.isDark
    ? ["#1e2015", "#24271a", "#1a1c12"]
    : theme.mode === "sepia"
      ? ["#f8efe0", "#f3e5cf", "#ebdabf"]
      : ["#fbfaf2", "#f6f6ea", "#eeecd8"];

  return (
    <Modal
      visible={visible}
      animationType="fade"
      statusBarTranslucent
      onRequestClose={handleFinish}
    >
      <LinearGradient colors={bgGradient} style={styles.root}>
        {/* Top safe header: step counter + quiet Skip button */}
        <View
          style={[
            styles.topBar,
            { paddingTop: Math.max(insets.top, 16) + 8 },
          ]}
        >
          <Text style={[styles.stepCounter, { color: theme.textSubtle }]}>
            {stepIndex + 1} / {ONBOARDING_SLIDES.length}
          </Text>

          <AppPressable
            onPress={handleFinish}
            haptic="selection"
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            accessibilityRole="button"
            accessibilityLabel={isReplay ? "Đóng hướng dẫn" : "Bỏ qua lời chào"}
            style={[
              styles.skipPill,
              {
                backgroundColor: theme.surfaceLow,
                borderColor: theme.borderSubtle,
              },
            ]}
          >
            <Text style={[styles.skipText, { color: theme.textMuted }]}>
              {isReplay ? "Đóng" : "Bỏ qua"}
            </Text>
          </AppPressable>
        </View>

        {/* Scrollable centered content for all iPhone screen heights */}
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.heroWrap}>
            <SlideMedallion icon={slide.icon} />
          </View>

          <Text style={[styles.kicker, { color: theme.secondary }]}>
            {slide.kicker}
          </Text>

          <Text style={[styles.title, { color: theme.primary }]}>
            {slide.title}
          </Text>

          <Text style={[styles.body, { color: theme.textMuted }]}>
            {slide.body}
          </Text>

          {/* Verbatim Scripture Card with signature Sacred Grace left gold bar */}
          <View
            style={[
              styles.verseCard,
              {
                backgroundColor: theme.card,
                borderColor: theme.borderSubtle,
              },
            ]}
          >
            <View
              style={[
                styles.verseLeftBar,
                { backgroundColor: theme.secondary },
              ]}
            />
            <Text style={[styles.verseText, { color: theme.primary }]}>
              “{slide.verse.text}”
            </Text>
            <Text style={[styles.verseRef, { color: theme.secondary }]}>
              — {slide.verse.reference}
            </Text>
          </View>

          {/* Gentle guidance hint */}
          <View
            style={[
              styles.tipRow,
              {
                backgroundColor: theme.secondarySoft,
                borderColor: theme.borderSubtle,
              },
            ]}
          >
            <Sparkles size={15} color={theme.secondary} strokeWidth={2} />
            <Text style={[styles.tipText, { color: theme.primary }]}>
              {slide.guideTip}
            </Text>
          </View>

          {/* Optional Invite Code / QR Entry on Final Slide (100% skip-friendly) */}
          {isLast ? (
            redeemedCode ? (
              <View
                style={[
                  styles.tipRow,
                  {
                    backgroundColor: theme.card,
                    borderColor: theme.secondary,
                  },
                ]}
              >
                <CheckCircle2 size={16} color={theme.secondary} />
                <Text style={[styles.tipText, { color: theme.primary }]}>
                  Đã nhận +1 Khiên Ân Điển dự phòng từ mã mời {redeemedCode}.
                </Text>
              </View>
            ) : (
              <InviteCodeRedeemBox
                compact
                onRedeemed={(res) => {
                  setRedeemedCode(res.code);
                  bumpDomain("streak");
                }}
              />
            )
          ) : null}
        </ScrollView>

        {/* Bottom Progress Dots & Navigation Buttons */}
        <View
          style={[
            styles.bottomBar,
            {
              paddingBottom: Math.max(insets.bottom, 20) + 8,
            },
          ]}
        >
          <View style={styles.dotsRow}>
            {ONBOARDING_SLIDES.map((s, idx) => {
              const active = idx === stepIndex;
              return (
                <AppPressable
                  key={s.id}
                  onPress={() => setStepIndex(idx)}
                  hitSlop={{ top: 10, bottom: 10, left: 6, right: 6 }}
                  accessibilityRole="button"
                  accessibilityLabel={`Chuyển đến trang ${idx + 1}`}
                  style={[
                    styles.dot,
                    {
                      width: active ? 26 : 8,
                      backgroundColor: active
                        ? theme.secondary
                        : theme.border,
                    },
                  ]}
                />
              );
            })}
          </View>

          <View style={styles.actionsRow}>
            {!isFirst ? (
              <AppPressable
                onPress={handlePrev}
                haptic="selection"
                accessibilityRole="button"
                accessibilityLabel="Quay lại trang trước"
                style={[
                  styles.prevBtn,
                  {
                    backgroundColor: theme.card,
                    borderColor: theme.borderSubtle,
                  },
                ]}
              >
                <ArrowLeft size={18} color={theme.primary} />
              </AppPressable>
            ) : null}

            <AppButton
              label={
                isLast
                  ? isReplay
                    ? "Trở về ứng dụng"
                    : "Bắt đầu cùng Chúa hôm nay"
                  : "Tiếp theo"
              }
              icon={
                !isLast ? (
                  <ArrowRight size={17} color={theme.onPrimary} />
                ) : undefined
              }
              onPress={handleNext}
              style={styles.nextBtn}
            />
          </View>
        </View>
      </LinearGradient>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  topBar: {
    paddingHorizontal: 22,
    paddingBottom: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  stepCounter: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 12,
    letterSpacing: 1.2,
  },
  skipPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  skipText: {
    fontFamily: FONT_FAMILY.sansSemiBold,
    fontSize: 12.5,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingVertical: 14,
    gap: 14,
  },
  heroWrap: {
    marginBottom: 4,
    alignItems: "center",
    justifyContent: "center",
  },
  brandShadow: {
    shadowColor: "#0a113d",
    shadowOpacity: 0.22,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  iconMedallionOuter: {
    width: 92,
    height: 92,
    borderRadius: 46,
    shadowColor: "#0a113d",
    shadowOpacity: 0.2,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 5,
  },
  iconMedallionInner: {
    width: 92,
    height: 92,
    borderRadius: 46,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  iconMedallionRing: {
    position: "absolute",
    top: 5,
    right: 5,
    bottom: 5,
    left: 5,
    borderRadius: 41,
    borderWidth: 1.2,
    borderColor: "rgba(245, 213, 133, 0.42)",
  },
  kicker: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 11,
    letterSpacing: 1.8,
    textTransform: "uppercase",
    textAlign: "center",
  },
  title: {
    fontFamily: FONT_FAMILY.serifBold,
    fontSize: 25,
    lineHeight: 34,
    textAlign: "center",
    maxWidth: 340,
  },
  body: {
    fontFamily: FONT_FAMILY.sansRegular,
    fontSize: 14.5,
    lineHeight: 23,
    textAlign: "center",
    maxWidth: 348,
  },
  verseCard: {
    width: "100%",
    maxWidth: 360,
    borderRadius: 18,
    borderWidth: 1,
    paddingVertical: 16,
    paddingHorizontal: 18,
    paddingLeft: 22,
    gap: 8,
    overflow: "hidden",
    position: "relative",
    marginTop: 4,
  },
  verseLeftBar: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    width: 4,
  },
  verseText: {
    fontFamily: FONT_FAMILY.serifItalic,
    fontSize: 15,
    lineHeight: 24,
  },
  verseRef: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 12,
  },
  tipRow: {
    width: "100%",
    maxWidth: 360,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  tipText: {
    flex: 1,
    fontFamily: FONT_FAMILY.sansMedium,
    fontSize: 12.5,
    lineHeight: 18,
  },
  bottomBar: {
    paddingHorizontal: 22,
    paddingTop: 12,
    gap: 16,
  },
  dotsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
  },
  dot: {
    height: 8,
    borderRadius: 4,
  },
  actionsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  prevBtn: {
    width: 50,
    height: 50,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  nextBtn: {
    flex: 1,
  },
});

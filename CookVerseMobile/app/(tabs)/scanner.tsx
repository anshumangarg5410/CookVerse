import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  TextInput,
  Animated,
  Dimensions,
  ActivityIndicator,
  Image,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { CameraView, useCameraPermissions } from "expo-camera";
import {
  X,
  Zap,
  ZapOff,
  Image as ImageIcon,
  Keyboard,
  CheckCircle2,
  Sparkles,
  ArrowLeft,
  AlertTriangle,
  RotateCcw,
  Search,
} from "lucide-react-native";

import { useTheme } from "../../context/ThemeContext";
import { productService } from "../../services/productService";
import { ScannedProduct } from "../../types";
import { Layout } from "../../constants/Layout";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");
const FRAME_WIDTH = 280;
const FRAME_HEIGHT = 180;

type ScannerStage = "scanning" | "detected" | "loading" | "not_found";

export default function ScannerScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();

  // 1. Camera Permissions
  const [permission, requestPermission] = useCameraPermissions();
  const [isTorchOn, setIsTorchOn] = useState(false);

  // 2. Stage & Scan States
  const [stage, setStage] = useState<ScannerStage>("scanning");
  const [scannedBarcode, setScannedBarcode] = useState<string | null>(null);
  const [previewProduct, setPreviewProduct] = useState<ScannedProduct | null>(null);
  const isProcessingRef = useRef(false);

  // 3. Manual Entry Modal State
  const [isManualModalVisible, setIsManualModalVisible] = useState(false);
  const [manualBarcodeInput, setManualBarcodeInput] = useState("");

  // 4. Laser Line Animated Value
  const laserAnim = useRef(new Animated.Value(0)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  // Run laser scanning animation
  useEffect(() => {
    let animation: Animated.CompositeAnimation | null = null;
    if (stage === "scanning") {
      animation = Animated.loop(
        Animated.sequence([
          Animated.timing(laserAnim, {
            toValue: FRAME_HEIGHT - 4,
            duration: 1800,
            useNativeDriver: true,
          }),
          Animated.timing(laserAnim, {
            toValue: 0,
            duration: 1800,
            useNativeDriver: true,
          }),
        ])
      );
      animation.start();
    }
    return () => {
      if (animation) animation.stop();
    };
  }, [stage]);

  // Run progress animation when in "loading" stage
  useEffect(() => {
    if (stage === "loading") {
      progressAnim.setValue(0);
      Animated.timing(progressAnim, {
        toValue: 1,
        duration: 1400,
        useNativeDriver: false,
      }).start();
    }
  }, [stage]);

  // Handle Barcode Scanned Event
  const handleBarcodeScanned = async ({ data }: { data: string }) => {
    if (isProcessingRef.current || !data) return;
    const cleanBarcode = String(data).trim();
    if (cleanBarcode.length < 6) return;

    isProcessingRef.current = true;
    setScannedBarcode(cleanBarcode);

    // ── STAGE 3: Show Barcode Detected Confirmation Modal ──
    setStage("detected");

    // Quick lookup to populate mini confirmation preview
    try {
      // Short delay for visual confirmation feedback
      setTimeout(async () => {
        setStage("loading");
        const product = await productService.getProductByBarcode(cleanBarcode);

        if (product) {
          setPreviewProduct(product);
          // Transition to full Product Details (Screens 5-8)
          setTimeout(() => {
            router.push({
              pathname: "/product/[barcode]",
              params: { barcode: cleanBarcode },
            } as any);
            // Reset scanner stage for when user returns
            setTimeout(() => {
              resetScanner();
            }, 600);
          }, 600);
        } else {
          setStage("not_found");
        }
      }, 700);
    } catch {
      setStage("not_found");
    }
  };

  const handleManualLookup = (code: string) => {
    setIsManualModalVisible(false);
    handleBarcodeScanned({ data: code });
  };

  const resetScanner = () => {
    isProcessingRef.current = false;
    setScannedBarcode(null);
    setPreviewProduct(null);
    setStage("scanning");
  };

  // ── PERMISSION PROMPT SCREEN ──
  if (!permission || !permission.granted) {
    return (
      <SafeAreaView
        style={[styles.safeArea, { backgroundColor: colors.background }]}
        edges={["top"]}
      >
        <View style={styles.permissionHeader}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={[styles.closeIconBtn, { backgroundColor: isDark ? "#241E1A" : "#F4ECE1" }]}
          >
            <ArrowLeft size={18} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>

        <View style={styles.permissionContainer}>
          <View
            style={[
              styles.permissionIconCircle,
              { backgroundColor: isDark ? "rgba(255, 122, 0, 0.15)" : "#FFF0E2" },
            ]}
          >
            <Sparkles size={36} color={colors.primary} />
          </View>

          <Text style={[styles.permissionTitle, { color: colors.textPrimary }]}>
            Camera Access Needed
          </Text>

          <Text style={[styles.permissionDesc, { color: colors.textSecondary }]}>
            CookVerse requires camera access to scan food barcodes and retrieve real-time
            nutritional information from Open Food Facts.
          </Text>

          <TouchableOpacity
            activeOpacity={0.88}
            onPress={requestPermission}
            style={[styles.enableCamBtn, { backgroundColor: colors.primary }]}
          >
            <Text style={styles.enableCamBtnText}>Enable Camera Access</Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => setIsManualModalVisible(true)}
            style={[
              styles.manualEntryBtn,
              {
                backgroundColor: isDark ? "#211D19" : "#FFF7EB",
                borderColor: isDark ? "#38302A" : "#F4DEC7",
              },
            ]}
          >
            <Keyboard size={16} color={colors.primary} />
            <Text style={[styles.manualEntryBtnText, { color: colors.primary }]}>
              Enter Barcode Manually
            </Text>
          </TouchableOpacity>
        </View>

        {/* Manual Input Modal */}
        {renderManualInputModal()}
      </SafeAreaView>
    );
  }

  // ── STAGE 4: LOADING PRODUCT SCREEN (Screen 4 Design) ──
  if (stage === "loading") {
    const progressWidth = progressAnim.interpolate({
      inputRange: [0, 1],
      outputRange: ["0%", "92%"],
    });

    return (
      <SafeAreaView
        style={[styles.safeArea, { backgroundColor: colors.background }]}
        edges={["top"]}
      >
        {/* Top Header */}
        <View style={styles.stageTopHeader}>
          <TouchableOpacity
            onPress={resetScanner}
            style={[styles.closeIconBtn, { backgroundColor: isDark ? "#241E1A" : "#F4ECE1" }]}
          >
            <ArrowLeft size={18} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>

        {/* Center Stage: Rotating / Pulsating Ring with Product Thumbnail */}
        <View style={styles.loadingStageContainer}>
          <View style={styles.pulsatingCircleWrap}>
            {/* Outer Subtle Aura */}
            <View
              style={[
                styles.pulsatingAura,
                {
                  backgroundColor: isDark ? "rgba(255, 122, 0, 0.12)" : "rgba(255, 122, 0, 0.08)",
                  borderColor: isDark ? "rgba(255, 122, 0, 0.25)" : "rgba(255, 122, 0, 0.2)",
                },
              ]}
            >
              {/* Product Card Container */}
              <View
                style={[
                  styles.loadingThumbCard,
                  {
                    backgroundColor: isDark ? "#1C1917" : "#FFFFFF",
                    borderColor: isDark ? "#28231E" : "#EFE6D9",
                  },
                ]}
              >
                <Image
                  source={
                    previewProduct?.imageUrl
                      ? { uri: previewProduct.imageUrl }
                      : require("../../assets/images/food-scanner.png")
                  }
                  style={styles.loadingThumbImg}
                  resizeMode="contain"
                />
              </View>
            </View>
          </View>

          {/* Loading Typography (Screen 4 Design) */}
          <Text style={[styles.loadingHeading, { color: colors.textPrimary }]}>
            Loading product details...
          </Text>

          <Text style={[styles.loadingSub, { color: colors.textSecondary }]}>
            We're fetching information from{"\n"}Open Food Facts.
          </Text>

          {/* Smooth Orange Progress Bar (Screen 4 Design) */}
          <View
            style={[
              styles.progressBarTrack,
              { backgroundColor: isDark ? "#28221D" : "#F3E7D5" },
            ]}
          >
            <Animated.View
              style={[
                styles.progressBarFill,
                { width: progressWidth, backgroundColor: colors.primary },
              ]}
            />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  // ── PRODUCT NOT FOUND SCREEN ──
  if (stage === "not_found") {
    return (
      <SafeAreaView
        style={[styles.safeArea, { backgroundColor: colors.background }]}
        edges={["top"]}
      >
        <View style={styles.stageTopHeader}>
          <TouchableOpacity
            onPress={resetScanner}
            style={[styles.closeIconBtn, { backgroundColor: isDark ? "#241E1A" : "#F4ECE1" }]}
          >
            <ArrowLeft size={18} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>

        <View style={styles.notFoundContainer}>
          <View
            style={[
              styles.notFoundIconCircle,
              { backgroundColor: isDark ? "rgba(239, 68, 68, 0.15)" : "#FEE2E2" },
            ]}
          >
            <AlertTriangle size={36} color="#EF4444" />
          </View>

          <Text style={[styles.notFoundHeading, { color: colors.textPrimary }]}>
            Product Not Found
          </Text>

          <Text style={[styles.notFoundSub, { color: colors.textSecondary }]}>
            No product information was found on Open Food Facts for barcode:
          </Text>

          <View
            style={[
              styles.barcodeBadge,
              {
                backgroundColor: isDark ? "#211D19" : "#FFF7EB",
                borderColor: isDark ? "#38302A" : "#F4DEC7",
              },
            ]}
          >
            <Text style={[styles.barcodeBadgeText, { color: colors.primary }]}>
              {scannedBarcode}
            </Text>
          </View>

          <TouchableOpacity
            activeOpacity={0.88}
            onPress={resetScanner}
            style={[styles.retryBtn, { backgroundColor: colors.primary }]}
          >
            <RotateCcw size={16} color="#FFFFFF" />
            <Text style={styles.retryBtnText}>Scan Another Barcode</Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => setIsManualModalVisible(true)}
            style={[
              styles.manualRetryBtn,
              {
                backgroundColor: isDark ? "#211D19" : "#FFF7EB",
                borderColor: isDark ? "#38302A" : "#F4DEC7",
              },
            ]}
          >
            <Text style={[styles.manualRetryBtnText, { color: colors.primary }]}>
              Enter Barcode Manually
            </Text>
          </TouchableOpacity>
        </View>

        {renderManualInputModal()}
      </SafeAreaView>
    );
  }

  // ── STAGE 2: LIVE CAMERA BARCODE SCANNER (Screen 2 Design) ──
  return (
    <View style={styles.cameraContainer}>
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        enableTorch={isTorchOn}
        barcodeScannerSettings={{
          barcodeTypes: ["ean13", "ean8", "upc_a", "upc_e", "code128", "qr"],
        }}
        onBarcodeScanned={stage === "scanning" ? handleBarcodeScanned : undefined}
      />

      {/* ── Dark Translucent Overlay with Cutout ── */}
      <View style={styles.overlayContainer}>
        {/* Top Dark Block */}
        <SafeAreaView style={styles.overlayTop} edges={["top"]}>
          {/* Top Actions: Close (X) & Flashlight Toggle */}
          <View style={styles.cameraTopBar}>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => router.back()}
              style={styles.cameraCircleBtn}
            >
              <X size={20} color="#FFFFFF" />
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setIsTorchOn(!isTorchOn)}
              style={[
                styles.cameraCircleBtn,
                isTorchOn && { backgroundColor: "rgba(255, 122, 0, 0.85)" },
              ]}
            >
              {isTorchOn ? (
                <Zap size={20} color="#FFFFFF" fill="#FFFFFF" />
              ) : (
                <ZapOff size={20} color="#FFFFFF" />
              )}
            </TouchableOpacity>
          </View>

          {/* Floating Instruction Pill (Screen 2 Design) */}
          <View style={styles.instructionPill}>
            <Text style={styles.instructionPillText}>
              Align the barcode within the frame
            </Text>
          </View>
        </SafeAreaView>

        {/* Center Cutout Row */}
        <View style={styles.overlayCenterRow}>
          <View style={styles.overlaySide} />

          {/* Viewfinder Cutout Box */}
          <View style={styles.viewfinderBox}>
            {/* 4 Corner Brackets (White Brackets from Screen 2) */}
            <View style={[styles.cornerBracket, styles.bracketTopLeft]} />
            <View style={[styles.cornerBracket, styles.bracketTopRight]} />
            <View style={[styles.cornerBracket, styles.bracketBottomLeft]} />
            <View style={[styles.cornerBracket, styles.bracketBottomRight]} />

            {/* Animated Orange Scanning Laser Line */}
            <Animated.View
              style={[
                styles.laserLine,
                { transform: [{ translateY: laserAnim }] },
              ]}
            >
              <View style={styles.laserGlow} />
            </Animated.View>
          </View>

          <View style={styles.overlaySide} />
        </View>

        {/* Bottom Dark Block with Controls */}
        <SafeAreaView style={styles.overlayBottom} edges={["bottom"]}>
          <View style={styles.cameraBottomBar}>
            {/* Left: Gallery Icon */}
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setIsManualModalVisible(true)}
              style={styles.cameraBottomSquareBtn}
            >
              <ImageIcon size={22} color="#FFFFFF" />
            </TouchableOpacity>

            {/* Center: "Scanning..." Pill (Screen 2 Design) */}
            <View style={styles.scanningPill}>
              <View style={styles.pulsingDot} />
              <Text style={styles.scanningPillText}>Scanning...</Text>
            </View>

            {/* Right: Manual Keyboard Barcode Entry Button */}
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setIsManualModalVisible(true)}
              style={styles.cameraBottomSquareBtn}
            >
              <Keyboard size={22} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </View>

      {/* ── STAGE 3: BARCODE DETECTED BOTTOM CONFIRMATION SHEET (Screen 3 Design) ── */}
      {stage === "detected" && (
        <View style={styles.detectedSheetWrapper}>
          <View
            style={[
              styles.detectedSheetCard,
              {
                backgroundColor: isDark ? "#1C1815" : "#FFFFFF",
                borderColor: isDark ? "#2D2620" : "#EFE6D9",
              },
            ]}
          >
            {/* Green Checkmark Circle */}
            <View style={styles.detectedCheckCircle}>
              <CheckCircle2 size={32} color="#10B981" />
            </View>

            {/* Heading & Barcode */}
            <Text style={[styles.detectedTitle, { color: colors.textPrimary }]}>
              Barcode detected!
            </Text>

            <Text style={[styles.detectedBarcodeNumber, { color: colors.textSecondary }]}>
              {scannedBarcode}
            </Text>

            {/* Mini Preview or Status Pill (Screen 3 Design) */}
            <View
              style={[
                styles.miniProductCard,
                {
                  backgroundColor: isDark ? "#241E1A" : "#FFF7EB",
                  borderColor: isDark ? "#38302A" : "#F4DEC7",
                },
              ]}
            >
              <Image
                source={require("../../assets/images/food-scanner.png")}
                style={styles.miniProductThumb}
                resizeMode="contain"
              />
              <View style={styles.miniProductTextWrap}>
                <Text
                  style={[styles.miniProductTitle, { color: colors.textPrimary }]}
                  numberOfLines={1}
                >
                  {scannedBarcode === "8901234567897"
                    ? "Sunfeast Marie Light Biscuits"
                    : "Verified Product"}
                </Text>
                <View style={styles.miniFetchingRow}>
                  <ActivityIndicator size="small" color={colors.primary} />
                  <Text style={[styles.miniFetchingText, { color: colors.primary }]}>
                    Fetching product information...
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </View>
      )}

      {/* ── Manual Barcode Entry Modal ── */}
      {renderManualInputModal()}
    </View>
  );

  // Helper: Manual Barcode Input Dialog
  function renderManualInputModal() {
    return (
      <Modal
        visible={isManualModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsManualModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View
            style={[
              styles.modalCard,
              {
                backgroundColor: isDark ? "#1C1917" : "#FFFFFF",
                borderColor: isDark ? "#28231E" : "#EFE6D9",
              },
            ]}
          >
            <View style={styles.modalHeaderRow}>
              <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
                Enter Barcode
              </Text>
              <TouchableOpacity onPress={() => setIsManualModalVisible(false)}>
                <X size={20} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <Text style={[styles.modalDesc, { color: colors.textSecondary }]}>
              Type any barcode digits or select one of the test products below:
            </Text>

            {/* Input field */}
            <TextInput
              style={[
                styles.barcodeInput,
                {
                  backgroundColor: isDark ? "#241E1A" : "#FFF7EB",
                  borderColor: isDark ? "#38302A" : "#F4DEC7",
                  color: colors.textPrimary,
                },
              ]}
              placeholder="e.g. 8901234567897"
              placeholderTextColor={isDark ? "#8E8277" : "#A69B90"}
              keyboardType="numeric"
              value={manualBarcodeInput}
              onChangeText={setManualBarcodeInput}
              autoFocus
            />

            {/* Sample Barcode Chips */}
            <Text style={[styles.sampleChipsLabel, { color: colors.textSecondary }]}>
              Quick Test Barcodes:
            </Text>
            <View style={styles.sampleChipsRow}>
              <TouchableOpacity
                onPress={() => setManualBarcodeInput("8901234567897")}
                style={[
                  styles.chipBtn,
                  manualBarcodeInput === "8901234567897" && styles.chipBtnActive,
                ]}
              >
                <Text style={styles.chipBtnText}>Marie Light (Design Demo)</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setManualBarcodeInput("3017624010701")}
                style={[
                  styles.chipBtn,
                  manualBarcodeInput === "3017624010701" && styles.chipBtnActive,
                ]}
              >
                <Text style={styles.chipBtnText}>Nutella</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setManualBarcodeInput("8901725013004")}
                style={[
                  styles.chipBtn,
                  manualBarcodeInput === "8901725013004" && styles.chipBtnActive,
                ]}
              >
                <Text style={styles.chipBtnText}>Sunfeast Family Pack</Text>
              </TouchableOpacity>
            </View>

            {/* Submit Button */}
            <TouchableOpacity
              activeOpacity={0.88}
              onPress={() => {
                if (manualBarcodeInput.trim()) {
                  handleManualLookup(manualBarcodeInput.trim());
                }
              }}
              style={[styles.modalSubmitBtn, { backgroundColor: colors.primary }]}
            >
              <Search size={16} color="#FFFFFF" />
              <Text style={styles.modalSubmitBtnText}>Lookup Product</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  }
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  cameraContainer: {
    flex: 1,
    backgroundColor: "#000000",
  },
  overlayContainer: {
    ...StyleSheet.absoluteFill,
  },
  overlayTop: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.65)",
    justifyContent: "space-between",
    alignItems: "center",
    paddingBottom: 16,
  },
  cameraTopBar: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  cameraCircleBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(255, 255, 255, 0.22)",
    alignItems: "center",
    justifyContent: "center",
  },
  instructionPill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "rgba(0, 0, 0, 0.75)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.15)",
  },
  instructionPillText: {
    color: "#FFFFFF",
    fontSize: 12.5,
    fontWeight: "700",
  },
  overlayCenterRow: {
    flexDirection: "row",
    height: FRAME_HEIGHT,
  },
  overlaySide: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.65)",
  },
  viewfinderBox: {
    width: FRAME_WIDTH,
    height: FRAME_HEIGHT,
    position: "relative",
    backgroundColor: "transparent",
  },
  cornerBracket: {
    position: "absolute",
    width: 24,
    height: 24,
    borderColor: "#FFFFFF",
  },
  bracketTopLeft: {
    top: 0,
    left: 0,
    borderTopWidth: 4,
    borderLeftWidth: 4,
    borderTopLeftRadius: 14,
  },
  bracketTopRight: {
    top: 0,
    right: 0,
    borderTopWidth: 4,
    borderRightWidth: 4,
    borderTopRightRadius: 14,
  },
  bracketBottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
    borderBottomLeftRadius: 14,
  },
  bracketBottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 4,
    borderRightWidth: 4,
    borderBottomRightRadius: 14,
  },
  laserLine: {
    position: "absolute",
    left: 4,
    right: 4,
    height: 2.5,
    backgroundColor: "#FF7200",
  },
  laserGlow: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "#FF7200",
    shadowColor: "#FF7200",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 8,
  },
  overlayBottom: {
    flex: 1.2,
    backgroundColor: "rgba(0, 0, 0, 0.65)",
    justifyContent: "center",
    alignItems: "center",
    paddingBottom: 24,
  },
  cameraBottomBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    paddingHorizontal: 28,
  },
  cameraBottomSquareBtn: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  scanningPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 24,
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4,
  },
  pulsingDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: "#FF7200",
  },
  scanningPillText: {
    fontSize: 13,
    fontWeight: "800",
    color: "#201B17",
  },
  detectedSheetWrapper: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 16,
    paddingBottom: Platform.OS === "ios" ? 36 : 24,
  },
  detectedSheetCard: {
    borderRadius: 28,
    padding: 22,
    alignItems: "center",
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 18,
    elevation: 8,
  },
  detectedCheckCircle: {
    marginBottom: 8,
  },
  detectedTitle: {
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  detectedBarcodeNumber: {
    fontSize: 13,
    fontWeight: "700",
    marginTop: 2,
    marginBottom: 14,
  },
  miniProductCard: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderRadius: 18,
    borderWidth: 1,
  },
  miniProductThumb: {
    width: 48,
    height: 48,
  },
  miniProductTextWrap: {
    flex: 1,
  },
  miniProductTitle: {
    fontSize: 13.5,
    fontWeight: "800",
    marginBottom: 4,
  },
  miniFetchingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  miniFetchingText: {
    fontSize: 11.5,
    fontWeight: "700",
  },
  stageTopHeader: {
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  closeIconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingStageContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
    paddingBottom: 60,
  },
  pulsatingCircleWrap: {
    marginBottom: 32,
  },
  pulsatingAura: {
    width: 170,
    height: 170,
    borderRadius: 85,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingThumbCard: {
    width: 120,
    height: 120,
    borderRadius: 24,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  loadingThumbImg: {
    width: "100%",
    height: "100%",
  },
  loadingHeading: {
    fontSize: 20,
    fontWeight: "800",
    textAlign: "center",
    letterSpacing: -0.3,
    marginBottom: 8,
  },
  loadingSub: {
    fontSize: 13,
    textAlign: "center",
    lineHeight: 18,
    marginBottom: 28,
  },
  progressBarTrack: {
    width: 180,
    height: 6,
    borderRadius: 3,
    overflow: "hidden",
  },
  progressBarFill: {
    height: "100%",
    borderRadius: 3,
  },
  notFoundContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
    paddingBottom: 60,
  },
  notFoundIconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  notFoundHeading: {
    fontSize: 20,
    fontWeight: "800",
    marginBottom: 8,
  },
  notFoundSub: {
    fontSize: 13,
    textAlign: "center",
    lineHeight: 18,
    marginBottom: 12,
  },
  barcodeBadge: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 24,
  },
  barcodeBadgeText: {
    fontSize: 13,
    fontWeight: "800",
  },
  retryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    width: "100%",
    paddingVertical: 14,
    borderRadius: 18,
    marginBottom: 10,
  },
  retryBtnText: {
    color: "#FFFFFF",
    fontSize: 13.5,
    fontWeight: "800",
  },
  manualRetryBtn: {
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    paddingVertical: 12,
    borderRadius: 18,
    borderWidth: 1,
  },
  manualRetryBtnText: {
    fontSize: 13,
    fontWeight: "700",
  },
  permissionHeader: {
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  permissionContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
    paddingBottom: 60,
  },
  permissionIconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },
  permissionTitle: {
    fontSize: 20,
    fontWeight: "800",
    letterSpacing: -0.3,
    marginBottom: 8,
  },
  permissionDesc: {
    fontSize: 13,
    textAlign: "center",
    lineHeight: 18,
    marginBottom: 24,
  },
  enableCamBtn: {
    width: "100%",
    paddingVertical: 14,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  enableCamBtnText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },
  manualEntryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    width: "100%",
    paddingVertical: 12,
    borderRadius: 18,
    borderWidth: 1,
  },
  manualEntryBtnText: {
    fontSize: 13,
    fontWeight: "700",
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.65)",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  modalCard: {
    width: "100%",
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    gap: 12,
  },
  modalHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: "800",
  },
  modalDesc: {
    fontSize: 12.5,
    lineHeight: 17,
  },
  barcodeInput: {
    width: "100%",
    height: 48,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    fontSize: 15,
    fontWeight: "700",
  },
  sampleChipsLabel: {
    fontSize: 11.5,
    fontWeight: "700",
    marginTop: 4,
  },
  sampleChipsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  chipBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: "rgba(255, 122, 0, 0.1)",
    borderWidth: 1,
    borderColor: "rgba(255, 122, 0, 0.25)",
  },
  chipBtnActive: {
    backgroundColor: "#FF7200",
  },
  chipBtnText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#FF7200",
  },
  modalSubmitBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    width: "100%",
    paddingVertical: 13,
    borderRadius: 16,
    marginTop: 6,
  },
  modalSubmitBtnText: {
    color: "#FFFFFF",
    fontSize: 13.5,
    fontWeight: "800",
  },
});

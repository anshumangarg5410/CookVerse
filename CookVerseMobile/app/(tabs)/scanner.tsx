import React, { useState, useEffect, useRef, useCallback } from "react";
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
  ScrollView,
  Platform,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useFocusEffect } from "expo-router";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as ImagePicker from "expo-image-picker";
import {
  ArrowLeft,
  Camera,
  Upload,
  Keyboard,
  Zap,
  ZapOff,
  X,
  CheckCircle2,
  Clock,
  Sparkles,
  AlertTriangle,
  RotateCcw,
  Search,
  HelpCircle,
  Info,
  FileText,
  Image as ImageIcon,
  ChevronRight,
  ShieldCheck,
  Check,
} from "lucide-react-native";

import { useTheme } from "../../context/ThemeContext";
import { productService } from "../../services/productService";
import { ScannedProduct, ProductHistoryItem } from "../../types";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const FRAME_WIDTH = Math.min(SCREEN_WIDTH * 0.78, 300);
const FRAME_HEIGHT = 190;

type ScanMode = "barcode" | "label" | "manual";
type ScannerStage = "idle" | "viewfinder" | "processing" | "not_found";

export default function ScannerScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();

  // 1. Modes & Stages
  const [activeMode, setActiveMode] = useState<ScanMode>("barcode");
  const [stage, setStage] = useState<ScannerStage>("idle");
  const [isCameraActive, setIsCameraActive] = useState(false);

  // 2. Camera Permissions & Torch
  const [permission, requestPermission] = useCameraPermissions();
  const [isTorchOn, setIsTorchOn] = useState(false);

  // 3. Scan & Processing State
  const [scannedBarcode, setScannedBarcode] = useState<string | null>(null);
  const [processingStep, setProcessingStep] = useState<number>(0);
  const isHandlingScanRef = useRef(false);
  const cancelProcessingRef = useRef(false);

  // 4. Recent Scans
  const [recentScans, setRecentScans] = useState<ProductHistoryItem[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);

  // 5. Modals & Dialogs
  const [isManualModalVisible, setIsManualModalVisible] = useState(false);
  const [manualBarcodeInput, setManualBarcodeInput] = useState("");
  const [isHelpModalVisible, setIsHelpModalVisible] = useState(false);

  // 6. Label Scan Mode State
  const [labelText, setLabelText] = useState("");
  const [isAnalyzingLabel, setIsAnalyzingLabel] = useState(false);
  const [labelResult, setLabelResult] = useState<any | null>(null);

  // 7. Animations
  const laserAnim = useRef(new Animated.Value(0)).current;
  const pulseRingAnim = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;

  // Load scan history when screen is focused
  useFocusEffect(
    useCallback(() => {
      loadRecentScans();
      return () => {
        // Cleanup camera when leaving screen
        setIsCameraActive(false);
        setIsTorchOn(false);
        isHandlingScanRef.current = false;
      };
    }, [])
  );

  const loadRecentScans = async () => {
    setIsLoadingHistory(true);
    try {
      const history = await productService.getScanHistory();
      setRecentScans(history);
    } catch {
      // Graceful fallback
    } finally {
      setIsLoadingHistory(false);
    }
  };

  // Laser scanner animation
  useEffect(() => {
    let anim: Animated.CompositeAnimation | null = null;
    if (stage === "viewfinder" && isCameraActive) {
      anim = Animated.loop(
        Animated.sequence([
          Animated.timing(laserAnim, {
            toValue: FRAME_HEIGHT - 6,
            duration: 1700,
            useNativeDriver: true,
          }),
          Animated.timing(laserAnim, {
            toValue: 0,
            duration: 1700,
            useNativeDriver: true,
          }),
        ])
      );
      anim.start();
    }
    return () => {
      if (anim) anim.stop();
    };
  }, [stage, isCameraActive]);

  // Processing pulsating glow animation
  useEffect(() => {
    let loopAnim: Animated.CompositeAnimation | null = null;
    if (stage === "processing") {
      loopAnim = Animated.loop(
        Animated.parallel([
          Animated.sequence([
            Animated.timing(pulseRingAnim, {
              toValue: 1,
              duration: 1200,
              useNativeDriver: true,
            }),
            Animated.timing(pulseRingAnim, {
              toValue: 0,
              duration: 1200,
              useNativeDriver: true,
            }),
          ]),
          Animated.timing(rotateAnim, {
            toValue: 1,
            duration: 2400,
            useNativeDriver: true,
          }),
        ])
      );
      loopAnim.start();
    }
    return () => {
      if (loopAnim) loopAnim.stop();
    };
  }, [stage]);

  // Handle Barcode Scanned Event
  const handleBarcodeScanned = async ({ data }: { data: string }) => {
    if (isHandlingScanRef.current || !data) return;
    const cleanBarcode = String(data).trim();
    if (cleanBarcode.length < 6) return;

    isHandlingScanRef.current = true;
    lookupBarcode(cleanBarcode);
  };

  // Central lookup method with 4 realistic processing stages (Screen 3)
  const lookupBarcode = async (barcode: string) => {
    cancelProcessingRef.current = false;
    setScannedBarcode(barcode);
    setStage("processing");
    setProcessingStep(0); // 0: Scanning barcode

    // Stage 1: Scanning barcode complete
    await delay(350);
    if (cancelProcessingRef.current) return;
    setProcessingStep(1); // 1: Fetching product details

    // Stage 2: Fetch product from backend
    try {
      const productPromise = productService.getProductByBarcode(barcode);
      const delayPromise = delay(600);
      const [product] = await Promise.all([productPromise, delayPromise]);

      if (cancelProcessingRef.current) return;

      if (!product) {
        setStage("not_found");
        isHandlingScanRef.current = false;
        return;
      }

      // Stage 3: Analyzing nutrition information
      setProcessingStep(2);
      await delay(500);
      if (cancelProcessingRef.current) return;

      // Stage 4: Preparing results
      setProcessingStep(3);
      await delay(350);
      if (cancelProcessingRef.current) return;

      // Save to recent history
      productService.saveProductToHistory(product);
      loadRecentScans();

      // Navigate to Product Overview / Details screen (Screen 4-8)
      router.push({
        pathname: "/product/[barcode]",
        params: { barcode: product.barcode },
      } as any);

      // Reset state for next scan
      setTimeout(() => {
        resetScanner();
      }, 500);
    } catch {
      if (!cancelProcessingRef.current) {
        setStage("not_found");
      }
      isHandlingScanRef.current = false;
    }
  };

  const handleStartCamera = async () => {
    if (!permission || !permission.granted) {
      const result = await requestPermission();
      if (!result.granted) {
        Alert.alert(
          "Camera Permission Required",
          "CookVerse needs camera access to scan barcodes on food products. You can also enter the barcode manually.",
          [
            { text: "Enter Manually", onPress: () => setIsManualModalVisible(true) },
            { text: "OK" },
          ]
        );
        return;
      }
    }
    setIsCameraActive(true);
    setStage("viewfinder");
    isHandlingScanRef.current = false;
  };

  const handleStopCamera = () => {
    setIsCameraActive(false);
    setIsTorchOn(false);
    setStage("idle");
    isHandlingScanRef.current = false;
  };

  const handleCancelProcessing = () => {
    cancelProcessingRef.current = true;
    resetScanner();
  };

  const resetScanner = () => {
    isHandlingScanRef.current = false;
    setScannedBarcode(null);
    setProcessingStep(0);
    setStage("idle");
    setIsCameraActive(false);
    setIsTorchOn(false);
  };

  const handleManualLookup = (code: string) => {
    setIsManualModalVisible(false);
    const clean = code.trim();
    if (clean.length >= 6) {
      isHandlingScanRef.current = true;
      lookupBarcode(clean);
    } else {
      Alert.alert("Invalid Barcode", "Please enter a valid product barcode (at least 6 digits).");
    }
  };

  // Upload image handler
  const handlePickImage = async () => {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permissionResult.granted) {
        Alert.alert(
          "Photo Access Required",
          "Please allow photo access to select product images for barcode scanning or ingredient analysis."
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: false,
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        // Image selected. Offer barcode prompt or label analysis
        Alert.alert(
          "Image Selected",
          "Would you like to analyze this image as an Ingredient Label or enter the barcode from it?",
          [
            {
              text: "Analyze Ingredient Label",
              onPress: () => {
                setActiveMode("label");
                handleAnalyzeLabelImage(result.assets[0].uri);
              },
            },
            {
              text: "Enter Barcode",
              onPress: () => setIsManualModalVisible(true),
            },
            { text: "Cancel", style: "cancel" },
          ]
        );
      }
    } catch (err) {
      console.warn("Failed to pick image:", err);
    }
  };

  // Label analysis handler
  const handleAnalyzeLabelImage = async (uri: string) => {
    setIsAnalyzingLabel(true);
    setLabelResult(null);
    try {
      // Connect to existing backend POST /api/products/label-analysis
      const res = await productService.analyzeIngredientLabel({ imageBase64: uri });
      setLabelResult(res?.data || null);
    } catch (err: any) {
      Alert.alert("Analysis Notice", err?.message || "Could not analyze label image. Please paste ingredient text.");
    } finally {
      setIsAnalyzingLabel(false);
    }
  };

  const handleAnalyzeLabelText = async () => {
    if (!labelText.trim()) {
      Alert.alert("Ingredients Required", "Please enter or paste the ingredient list from the product label.");
      return;
    }
    setIsAnalyzingLabel(true);
    setLabelResult(null);
    try {
      const res = await productService.analyzeIngredientLabel({ text: labelText.trim() });
      setLabelResult(res?.data || null);
    } catch (err: any) {
      Alert.alert("Analysis Error", err?.message || "Failed to analyze ingredients. Please try again.");
    } finally {
      setIsAnalyzingLabel(false);
    }
  };

  // Time formatter for recent scans
  const formatTimeAgo = (dateStr?: string | Date) => {
    if (!dateStr) return "Recently";
    try {
      const diffMs = Date.now() - new Date(dateStr).getTime();
      const diffMins = Math.floor(diffMs / 60000);
      if (diffMins < 60) return `${Math.max(1, diffMins)}m ago`;
      const diffHours = Math.floor(diffMins / 60);
      if (diffHours < 24) return `${diffHours}h ago`;
      const diffDays = Math.floor(diffHours / 24);
      if (diffDays === 1) return "Yesterday";
      if (diffDays < 7) return `${diffDays} days ago`;
      const diffWeeks = Math.floor(diffDays / 7);
      return `${diffWeeks} week${diffWeeks > 1 ? "s" : ""} ago`;
    } catch {
      return "Recently";
    }
  };

  // ─────────────────────────────────────────────────────────────
  // RENDER: STAGE 3 — PROCESSING SCREEN (Design Screen 3)
  // ─────────────────────────────────────────────────────────────
  if (stage === "processing") {
    const spin = rotateAnim.interpolate({
      inputRange: [0, 1],
      outputRange: ["0deg", "360deg"],
    });

    const steps = [
      { id: 0, label: "Scanning barcode" },
      { id: 1, label: "Fetching product details" },
      { id: 2, label: "Analyzing nutrition information" },
      { id: 3, label: "Preparing your results" },
    ];

    return (
      <SafeAreaView
        style={[styles.safeArea, { backgroundColor: isDark ? "#12100E" : "#FFFDFC" }]}
        edges={["top", "bottom"]}
      >
        {/* Top Back Action */}
        <View style={styles.processingHeader}>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={handleCancelProcessing}
            style={[styles.headerIconBtn, { backgroundColor: isDark ? "#1E1A17" : "#F4ECE1" }]}
          >
            <ArrowLeft size={18} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>

        {/* Center Glowing Ring with Thumbnail */}
        <View style={styles.processingCenterWrap}>
          <View style={styles.processingRingContainer}>
            {/* Animated Orange Glow Ring */}
            <Animated.View
              style={[
                styles.processingRotatingRing,
                {
                  transform: [{ rotate: spin }],
                  borderColor: isDark ? "rgba(255, 114, 0, 0.25)" : "rgba(255, 114, 0, 0.2)",
                  borderTopColor: colors.primary,
                  borderRightColor: colors.primary,
                },
              ]}
            />

            {/* Center Product Thumbnail Card */}
            <View
              style={[
                styles.processingThumbCard,
                { backgroundColor: isDark ? "#1E1B18" : "#FFFFFF", borderColor: isDark ? "#2D2620" : "#EFE6D9" },
              ]}
            >
              <Image
                source={require("../../assets/images/scanner-mascot.png")}
                style={styles.processingThumbImg}
                resizeMode="cover"
              />
            </View>
          </View>

          {/* Heading & Subtitle */}
          <Text style={[styles.processingTitle, { color: colors.textPrimary }]}>
            Analyzing product...
          </Text>
          <Text style={[styles.processingSubtitle, { color: colors.textSecondary }]}>
            Fetching ingredient and nutrition information. This may take a few seconds.
          </Text>

          {/* Step-by-Step Progress Checklist (Screen 3) */}
          <View style={styles.processingStepsWrap}>
            {steps.map((item, index) => {
              const isCompleted = processingStep > index;
              const isCurrent = processingStep === index;

              return (
                <View key={item.id} style={styles.processingStepRow}>
                  {isCompleted ? (
                    <View style={styles.stepIconCompleted}>
                      <Check size={14} color="#10B981" strokeWidth={3} />
                    </View>
                  ) : isCurrent ? (
                    <View style={styles.stepIconCurrent}>
                      <ActivityIndicator size="small" color={colors.primary} />
                    </View>
                  ) : (
                    <View
                      style={[
                        styles.stepIconPending,
                        { borderColor: isDark ? "#38312B" : "#D4C8B8" },
                      ]}
                    />
                  )}

                  <Text
                    style={[
                      styles.processingStepText,
                      {
                        color: isCompleted
                          ? colors.textPrimary
                          : isCurrent
                          ? colors.primary
                          : colors.textSecondary,
                        fontWeight: isCurrent ? "700" : "500",
                        opacity: isCompleted || isCurrent ? 1 : 0.6,
                      },
                    ]}
                  >
                    {item.label}
                  </Text>
                </View>
              );
            })}
          </View>

          {/* Cancel Action Button */}
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={handleCancelProcessing}
            style={[
              styles.cancelBtn,
              { backgroundColor: isDark ? "#1E1A17" : "#F4ECE1", borderColor: isDark ? "#2D2620" : "#E5DACB" },
            ]}
          >
            <Text style={[styles.cancelBtnText, { color: colors.textPrimary }]}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // ─────────────────────────────────────────────────────────────
  // RENDER: PRODUCT NOT FOUND SCREEN
  // ─────────────────────────────────────────────────────────────
  if (stage === "not_found") {
    return (
      <SafeAreaView
        style={[styles.safeArea, { backgroundColor: isDark ? "#12100E" : "#FFFDFC" }]}
        edges={["top", "bottom"]}
      >
        <View style={styles.processingHeader}>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={resetScanner}
            style={[styles.headerIconBtn, { backgroundColor: isDark ? "#1E1A17" : "#F4ECE1" }]}
          >
            <ArrowLeft size={18} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>

        <View style={styles.notFoundCenterWrap}>
          <View
            style={[
              styles.notFoundIconCircle,
              { backgroundColor: isDark ? "rgba(239, 68, 68, 0.15)" : "#FEE2E2" },
            ]}
          >
            <AlertTriangle size={38} color="#EF4444" />
          </View>

          <Text style={[styles.notFoundTitle, { color: colors.textPrimary }]}>
            Product Not Found
          </Text>

          <Text style={[styles.notFoundSubtitle, { color: colors.textSecondary }]}>
            No product information was found on Open Food Facts for barcode:
          </Text>

          <View
            style={[
              styles.barcodePill,
              { backgroundColor: isDark ? "#1E1A17" : "#FFF7EB", borderColor: isDark ? "#2D2620" : "#F4DEC7" },
            ]}
          >
            <Text style={[styles.barcodePillText, { color: colors.primary }]}>
              {scannedBarcode}
            </Text>
          </View>

          <TouchableOpacity
            activeOpacity={0.88}
            onPress={handleStartCamera}
            style={[styles.primaryActionBtn, { backgroundColor: colors.primary, marginTop: 24 }]}
          >
            <RotateCcw size={16} color="#FFFFFF" />
            <Text style={styles.primaryActionBtnText}>Scan Another Barcode</Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => setIsManualModalVisible(true)}
            style={[
              styles.secondaryActionBtn,
              { backgroundColor: isDark ? "#1E1A17" : "#F4ECE1", borderColor: isDark ? "#2D2620" : "#E5DACB" },
            ]}
          >
            <Keyboard size={16} color={colors.textPrimary} />
            <Text style={[styles.secondaryActionBtnText, { color: colors.textPrimary }]}>
              Enter Barcode Manually
            </Text>
          </TouchableOpacity>
        </View>

        {renderManualInputModal()}
      </SafeAreaView>
    );
  }

  // ─────────────────────────────────────────────────────────────
  // RENDER: STAGE 2 — LIVE CAMERA BARCODE SCANNER (Design Screen 2)
  // ─────────────────────────────────────────────────────────────
  if (stage === "viewfinder" && isCameraActive) {
    return (
      <View style={styles.cameraFullContainer}>
        {/* Live Camera View */}
        <CameraView
          style={StyleSheet.absoluteFill}
          facing="back"
          enableTorch={isTorchOn}
          barcodeScannerSettings={{
            barcodeTypes: ["ean13", "ean8", "upc_a", "upc_e", "code128", "qr"],
          }}
          onBarcodeScanned={handleBarcodeScanned}
        />

        {/* Top Dark Overlay Header with Mode Tabs */}
        <SafeAreaView style={styles.cameraOverlayTop} edges={["top"]}>
          {/* Header Row */}
          <View style={styles.cameraHeaderRow}>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={handleStopCamera}
              style={styles.cameraRoundBtn}
            >
              <ArrowLeft size={20} color="#FFFFFF" />
            </TouchableOpacity>

            <Text style={styles.cameraHeaderTitle}>Ingredient Scanner</Text>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setIsHelpModalVisible(true)}
              style={styles.cameraRoundBtn}
            >
              <HelpCircle size={18} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          {/* Mode Selector in Camera View */}
          <View style={styles.cameraModeSelector}>
            <TouchableOpacity
              activeOpacity={0.85}
              style={[styles.cameraModeTab, styles.cameraModeTabActive]}
            >
              <Text style={styles.cameraModeTextActive}>Barcode</Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => {
                handleStopCamera();
                setActiveMode("label");
              }}
              style={styles.cameraModeTab}
            >
              <Text style={styles.cameraModeText}>Label</Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => {
                handleStopCamera();
                setActiveMode("manual");
                setIsManualModalVisible(true);
              }}
              style={styles.cameraModeTab}
            >
              <Text style={styles.cameraModeText}>Manual</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>

        {/* Center Viewfinder Reticle */}
        <View style={styles.viewfinderCenterWrap}>
          <View style={styles.viewfinderBox}>
            {/* 4 White Corner Brackets */}
            <View style={[styles.cornerBracket, styles.bracketTopLeft]} />
            <View style={[styles.cornerBracket, styles.bracketTopRight]} />
            <View style={[styles.cornerBracket, styles.bracketBottomLeft]} />
            <View style={[styles.cornerBracket, styles.bracketBottomRight]} />

            {/* Orange Laser Line */}
            <Animated.View
              style={[
                styles.laserLine,
                { transform: [{ translateY: laserAnim }] },
              ]}
            />
          </View>

          {/* Instruction Pill Badge (Screen 2) */}
          <View style={styles.instructionBadge}>
            <View style={styles.orangeDot} />
            <Text style={styles.instructionBadgeText}>
              Align the barcode within the frame
            </Text>
          </View>
        </View>

        {/* Bottom Dark Overlay with Controls Bar (Screen 2) */}
        <SafeAreaView style={styles.cameraOverlayBottom} edges={["bottom"]}>
          <View style={styles.cameraControlsBar}>
            {/* Gallery Upload Button */}
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={handlePickImage}
              style={styles.cameraSquareActionBtn}
            >
              <ImageIcon size={22} color="#FFFFFF" />
            </TouchableOpacity>

            {/* Center Orange Shutter Scan Button */}
            <TouchableOpacity
              activeOpacity={0.88}
              onPress={() => {
                // Trigger manual entry fallback if camera doesn't detect
                setIsManualModalVisible(true);
              }}
              style={[styles.cameraShutterBtn, { backgroundColor: colors.primary }]}
            >
              {/* Barcode stripes icon representation */}
              <View style={styles.barcodeIconWrap}>
                <View style={[styles.stripe, { width: 3, height: 24 }]} />
                <View style={[styles.stripe, { width: 2, height: 24 }]} />
                <View style={[styles.stripe, { width: 4, height: 24 }]} />
                <View style={[styles.stripe, { width: 2, height: 24 }]} />
                <View style={[styles.stripe, { width: 3, height: 24 }]} />
              </View>
            </TouchableOpacity>

            {/* Torch Flashlight Toggle */}
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setIsTorchOn(!isTorchOn)}
              style={[
                styles.cameraSquareActionBtn,
                isTorchOn && { backgroundColor: "rgba(255, 114, 0, 0.85)" },
              ]}
            >
              {isTorchOn ? (
                <Zap size={22} color="#FFFFFF" fill="#FFFFFF" />
              ) : (
                <ZapOff size={22} color="#FFFFFF" />
              )}
            </TouchableOpacity>
          </View>
        </SafeAreaView>

        {renderManualInputModal()}
        {renderHelpModal()}
      </View>
    );
  }

  // ─────────────────────────────────────────────────────────────
  // RENDER: STAGE 1 — SCANNER HOME (Design Screen 1)
  // ─────────────────────────────────────────────────────────────
  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: isDark ? "#12100E" : "#FFFDFC" }]}
      edges={["top"]}
    >
      <ScrollView
        style={styles.homeScrollView}
        contentContainerStyle={styles.homeScrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ── A. HEADER (Screen 1) ── */}
        <View style={styles.homeHeader}>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => router.back()}
            style={[styles.headerIconBtn, { backgroundColor: isDark ? "#1E1A17" : "#F4ECE1" }]}
          >
            <ArrowLeft size={18} color={colors.textPrimary} />
          </TouchableOpacity>

          <View style={styles.homeHeaderCenter}>
            <Text style={[styles.homeHeaderTitle, { color: colors.textPrimary }]}>
              Ingredient Scanner
            </Text>
            <Text style={[styles.homeHeaderSubtitle, { color: colors.textSecondary }]}>
              Scan a product to understand its ingredients, nutrition and more.
            </Text>
          </View>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => setIsHelpModalVisible(true)}
            style={[styles.headerIconBtn, { backgroundColor: isDark ? "#1E1A17" : "#F4ECE1" }]}
          >
            <HelpCircle size={18} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>

        {/* ── B. SCANNING MODE SELECTOR (Screen 1) ── */}
        <View
          style={[
            styles.modeSelectorWrap,
            { backgroundColor: isDark ? "#1C1815" : "#F3EBE0", borderColor: isDark ? "#28231E" : "#E5DACB" },
          ]}
        >
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => setActiveMode("barcode")}
            style={[
              styles.modeTabBtn,
              activeMode === "barcode" && [styles.modeTabBtnActive, { backgroundColor: colors.primary }],
            ]}
          >
            <Text
              style={[
                styles.modeTabText,
                activeMode === "barcode" ? styles.modeTabTextActive : { color: colors.textSecondary },
              ]}
            >
              Barcode
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => setActiveMode("label")}
            style={[
              styles.modeTabBtn,
              activeMode === "label" && [styles.modeTabBtnActive, { backgroundColor: colors.primary }],
            ]}
          >
            <Text
              style={[
                styles.modeTabText,
                activeMode === "label" ? styles.modeTabTextActive : { color: colors.textSecondary },
              ]}
            >
              Label
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => {
              setActiveMode("manual");
              setIsManualModalVisible(true);
            }}
            style={[
              styles.modeTabBtn,
              activeMode === "manual" && [styles.modeTabBtnActive, { backgroundColor: colors.primary }],
            ]}
          >
            <Text
              style={[
                styles.modeTabText,
                activeMode === "manual" ? styles.modeTabTextActive : { color: colors.textSecondary },
              ]}
            >
              Manual
            </Text>
          </TouchableOpacity>
        </View>

        {/* ── C. SCANNER PREVIEW / HERO CARD (Screen 1) ── */}
        {activeMode === "barcode" && (
          <>
            <View
              style={[
                styles.heroCard,
                {
                  backgroundColor: isDark ? "#1C1815" : "#FFFFFF",
                  borderColor: isDark ? "#28231E" : "#EFE6D9",
                },
              ]}
            >
              {/* 3D Mascot Image */}
              <View style={styles.mascotWrap}>
                <Image
                  source={require("../../assets/images/scanner-mascot.png")}
                  style={styles.mascotImg}
                  resizeMode="contain"
                />
              </View>

              <Text style={[styles.heroCardTitle, { color: colors.textPrimary }]}>
                Scan a product
              </Text>
              <Text style={[styles.heroCardSubtitle, { color: colors.textSecondary }]}>
                Point your camera at a product barcode to get instant information.
              </Text>

              {/* Start Camera CTA Button */}
              <TouchableOpacity
                activeOpacity={0.88}
                onPress={handleStartCamera}
                style={[styles.startCamBtn, { backgroundColor: colors.primary }]}
              >
                <Camera size={18} color="#FFFFFF" strokeWidth={2.4} />
                <Text style={styles.startCamBtnText}>Start Camera</Text>
              </TouchableOpacity>
            </View>

            {/* ── D. SECONDARY ACTIONS (Screen 1) ── */}
            <View style={styles.secondaryActionsRow}>
              <TouchableOpacity
                activeOpacity={0.82}
                onPress={handlePickImage}
                style={[
                  styles.secondaryActionCard,
                  {
                    backgroundColor: isDark ? "#1C1815" : "#FFFFFF",
                    borderColor: isDark ? "#28231E" : "#EFE6D9",
                  },
                ]}
              >
                <Upload size={17} color={colors.primary} />
                <Text style={[styles.secondaryActionCardText, { color: colors.textPrimary }]}>
                  Upload Image
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.82}
                onPress={() => setIsManualModalVisible(true)}
                style={[
                  styles.secondaryActionCard,
                  {
                    backgroundColor: isDark ? "#1C1815" : "#FFFFFF",
                    borderColor: isDark ? "#28231E" : "#EFE6D9",
                  },
                ]}
              >
                <Keyboard size={17} color={colors.primary} />
                <Text style={[styles.secondaryActionCardText, { color: colors.textPrimary }]}>
                  Enter Manually
                </Text>
              </TouchableOpacity>
            </View>
          </>
        )}

        {/* ── LABEL SCANNER MODE ── */}
        {activeMode === "label" && (
          <View
            style={[
              styles.heroCard,
              {
                backgroundColor: isDark ? "#1C1815" : "#FFFFFF",
                borderColor: isDark ? "#28231E" : "#EFE6D9",
              },
            ]}
          >
            <View
              style={[
                styles.labelModeIconWrap,
                { backgroundColor: isDark ? "rgba(255, 114, 0, 0.12)" : "#FFF3E5" },
              ]}
            >
              <FileText size={34} color={colors.primary} />
            </View>

            <Text style={[styles.heroCardTitle, { color: colors.textPrimary }]}>
              Ingredient Label Analysis
            </Text>
            <Text style={[styles.heroCardSubtitle, { color: colors.textSecondary }]}>
              Paste nutrition facts or ingredient list text from packaging for instant culinary & allergen breakdown.
            </Text>

            <TextInput
              style={[
                styles.labelTextInput,
                {
                  backgroundColor: isDark ? "#151210" : "#F8F4EE",
                  borderColor: isDark ? "#2B241E" : "#E7DBCB",
                  color: colors.textPrimary,
                },
              ]}
              placeholder="e.g. Refined wheat flour (maida), sugar, palm oil, cocoa solids, raising agents (500, 503), iodised salt..."
              placeholderTextColor={isDark ? "#8E8277" : "#A69B90"}
              multiline
              numberOfLines={4}
              value={labelText}
              onChangeText={setLabelText}
            />

            <TouchableOpacity
              activeOpacity={0.88}
              onPress={handleAnalyzeLabelText}
              disabled={isAnalyzingLabel}
              style={[styles.startCamBtn, { backgroundColor: colors.primary, marginTop: 12 }]}
            >
              {isAnalyzingLabel ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <>
                  <Sparkles size={18} color="#FFFFFF" strokeWidth={2.2} />
                  <Text style={styles.startCamBtnText}>Analyze Ingredients</Text>
                </>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.82}
              onPress={handlePickImage}
              style={[
                styles.labelUploadBtn,
                {
                  backgroundColor: isDark ? "#231E1A" : "#F3EBE0",
                  borderColor: isDark ? "#332B24" : "#E5DACB",
                },
              ]}
            >
              <Upload size={16} color={colors.textPrimary} />
              <Text style={[styles.labelUploadBtnText, { color: colors.textPrimary }]}>
                Or Upload Label Image
              </Text>
            </TouchableOpacity>

            {/* Label Analysis Results */}
            {labelResult && (
              <View
                style={[
                  styles.labelResultBox,
                  {
                    backgroundColor: isDark ? "#171412" : "#F9F6F1",
                    borderColor: isDark ? "#2D2620" : "#E5DACB",
                  },
                ]}
              >
                <Text style={[styles.labelResultTitle, { color: colors.textPrimary }]}>
                  Analysis Results
                </Text>
                {labelResult.allergens && labelResult.allergens.length > 0 ? (
                  <View style={styles.allergensRow}>
                    {labelResult.allergens.map((item: string, i: number) => (
                      <View key={i} style={styles.allergenChip}>
                        <Text style={styles.allergenChipText}>{item}</Text>
                      </View>
                    ))}
                  </View>
                ) : (
                  <Text style={[styles.labelResultDesc, { color: colors.textSecondary }]}>
                    No common allergens detected from provided text.
                  </Text>
                )}
                {labelResult.note && (
                  <Text style={[styles.labelResultNote, { color: colors.primary }]}>
                    {labelResult.note}
                  </Text>
                )}
              </View>
            )}
          </View>
        )}

        {/* ── MANUAL MODE CARD ── */}
        {activeMode === "manual" && (
          <View
            style={[
              styles.heroCard,
              {
                backgroundColor: isDark ? "#1C1815" : "#FFFFFF",
                borderColor: isDark ? "#28231E" : "#EFE6D9",
              },
            ]}
          >
            <View
              style={[
                styles.labelModeIconWrap,
                { backgroundColor: isDark ? "rgba(255, 114, 0, 0.12)" : "#FFF3E5" },
              ]}
            >
              <Keyboard size={34} color={colors.primary} />
            </View>

            <Text style={[styles.heroCardTitle, { color: colors.textPrimary }]}>
              Enter Product Barcode
            </Text>
            <Text style={[styles.heroCardSubtitle, { color: colors.textSecondary }]}>
              Type the numbers printed beneath the barcode stripes on the product.
            </Text>

            <TextInput
              style={[
                styles.manualInputInline,
                {
                  backgroundColor: isDark ? "#151210" : "#F8F4EE",
                  borderColor: isDark ? "#2B241E" : "#E7DBCB",
                  color: colors.textPrimary,
                },
              ]}
              placeholder="e.g. 5449000000996"
              placeholderTextColor={isDark ? "#8E8277" : "#A69B90"}
              keyboardType="numeric"
              value={manualBarcodeInput}
              onChangeText={setManualBarcodeInput}
            />

            <TouchableOpacity
              activeOpacity={0.88}
              onPress={() => handleManualLookup(manualBarcodeInput)}
              style={[styles.startCamBtn, { backgroundColor: colors.primary, marginTop: 12 }]}
            >
              <Search size={18} color="#FFFFFF" strokeWidth={2.4} />
              <Text style={styles.startCamBtnText}>Lookup Product</Text>
            </TouchableOpacity>

            {/* Quick Test Barcodes */}
            <Text style={[styles.quickChipsTitle, { color: colors.textSecondary }]}>
              Quick Test Products:
            </Text>
            <View style={styles.quickChipsWrap}>
              {[
                { name: "Oreo", code: "7622210449283" },
                { name: "Coca-Cola", code: "5449000000996" },
                { name: "Nutella", code: "3017620422003" },
                { name: "Amul Milk", code: "8901262010010" },
              ].map((item) => (
                <TouchableOpacity
                  key={item.code}
                  onPress={() => {
                    setManualBarcodeInput(item.code);
                    handleManualLookup(item.code);
                  }}
                  style={[
                    styles.quickChipBtn,
                    {
                      backgroundColor: isDark ? "#231E1A" : "#F3EBE0",
                      borderColor: isDark ? "#332B24" : "#E5DACB",
                    },
                  ]}
                >
                  <Text style={[styles.quickChipText, { color: colors.textPrimary }]}>
                    {item.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* ── E. RECENT SCANS SECTION (Screen 1) ── */}
        <View style={styles.recentScansHeader}>
          <View style={styles.recentScansTitleRow}>
            <Clock size={16} color={colors.primary} />
            <Text style={[styles.recentScansTitle, { color: colors.textPrimary }]}>
              Recent Scans
            </Text>
          </View>

          {recentScans.length > 0 && (
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => {
                // Open first item or toggle all
                if (recentScans[0]) {
                  router.push({
                    pathname: "/product/[barcode]",
                    params: { barcode: recentScans[0].barcode },
                  } as any);
                }
              }}
              style={styles.viewAllBtn}
            >
              <Text style={[styles.viewAllText, { color: colors.textSecondary }]}>View All</Text>
              <ChevronRight size={14} color={colors.textSecondary} />
            </TouchableOpacity>
          )}
        </View>

        {/* Recent Scans Carousel */}
        {recentScans.length > 0 ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.recentScansScrollList}
          >
            {recentScans.map((item) => (
              <TouchableOpacity
                key={item.barcode}
                activeOpacity={0.82}
                onPress={() => {
                  router.push({
                    pathname: "/product/[barcode]",
                    params: { barcode: item.barcode },
                  } as any);
                }}
                style={[
                  styles.recentProductCard,
                  {
                    backgroundColor: isDark ? "#1C1815" : "#FFFFFF",
                    borderColor: isDark ? "#28231E" : "#EFE6D9",
                  },
                ]}
              >
                <View
                  style={[
                    styles.recentThumbWrap,
                    { backgroundColor: isDark ? "#231E1A" : "#F8F4EE" },
                  ]}
                >
                  {item.imageUrl ? (
                    <Image
                      source={{ uri: item.imageUrl }}
                      style={styles.recentThumbImg}
                      resizeMode="contain"
                    />
                  ) : (
                    <Image
                      source={require("../../assets/images/food-scanner.png")}
                      style={styles.recentThumbImg}
                      resizeMode="contain"
                    />
                  )}
                </View>
                <Text
                  style={[styles.recentProductName, { color: colors.textPrimary }]}
                  numberOfLines={1}
                >
                  {item.name || item.productName || "Product"}
                </Text>
                <Text style={[styles.recentProductTime, { color: colors.textSecondary }]}>
                  {formatTimeAgo(item.scannedAt)}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        ) : (
          <View
            style={[
              styles.recentScansEmptyCard,
              {
                backgroundColor: isDark ? "#1C1815" : "#FFFFFF",
                borderColor: isDark ? "#28231E" : "#EFE6D9",
              },
            ]}
          >
            <Clock size={20} color={colors.textSecondary} />
            <Text style={[styles.recentScansEmptyText, { color: colors.textSecondary }]}>
              {isLoadingHistory
                ? "Loading scan history..."
                : "No recent scans yet. Scan your first product above!"}
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Manual Input Dialog Modal */}
      {renderManualInputModal()}

      {/* Help / Information Modal */}
      {renderHelpModal()}
    </SafeAreaView>
  );

  // ─────────────────────────────────────────────────────────────
  // MODAL: MANUAL BARCODE ENTRY DIALOG
  // ─────────────────────────────────────────────────────────────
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
              <TouchableOpacity
                onPress={() => setIsManualModalVisible(false)}
                style={styles.modalCloseBtn}
              >
                <X size={18} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <Text style={[styles.modalDesc, { color: colors.textSecondary }]}>
              Enter the 6 to 14 digit barcode printed on your product packaging:
            </Text>

            <TextInput
              style={[
                styles.modalBarcodeTextInput,
                {
                  backgroundColor: isDark ? "#241E1A" : "#FFF7EB",
                  borderColor: isDark ? "#38302A" : "#F4DEC7",
                  color: colors.textPrimary,
                },
              ]}
              placeholder="e.g. 7622210449283"
              placeholderTextColor={isDark ? "#8E8277" : "#A69B90"}
              keyboardType="numeric"
              value={manualBarcodeInput}
              onChangeText={setManualBarcodeInput}
              autoFocus
            />

            {/* Quick Test Barcode Buttons */}
            <Text style={[styles.sampleChipsLabel, { color: colors.textSecondary }]}>
              Sample Products:
            </Text>
            <View style={styles.sampleChipsRow}>
              {[
                { label: "Oreo", code: "7622210449283" },
                { label: "Coca-Cola", code: "5449000000996" },
                { label: "Nutella", code: "3017620422003" },
                { label: "Amul Milk", code: "8901262010010" },
              ].map((item) => (
                <TouchableOpacity
                  key={item.code}
                  onPress={() => setManualBarcodeInput(item.code)}
                  style={[
                    styles.chipBtn,
                    manualBarcodeInput === item.code && styles.chipBtnActive,
                    {
                      backgroundColor: isDark ? "#241E1A" : "#F5EFE6",
                      borderColor: isDark ? "#38302A" : "#E7DBCB",
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.chipBtnText,
                      { color: manualBarcodeInput === item.code ? colors.primary : colors.textPrimary },
                    ]}
                  >
                    {item.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity
              activeOpacity={0.88}
              onPress={() => {
                if (manualBarcodeInput.trim()) {
                  handleManualLookup(manualBarcodeInput.trim());
                }
              }}
              style={[styles.modalSubmitBtn, { backgroundColor: colors.primary }]}
            >
              <Search size={16} color="#FFFFFF" strokeWidth={2.4} />
              <Text style={styles.modalSubmitBtnText}>Lookup Product</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  }

  // ─────────────────────────────────────────────────────────────
  // MODAL: HELP & INFORMATION DIALOG
  // ─────────────────────────────────────────────────────────────
  function renderHelpModal() {
    return (
      <Modal
        visible={isHelpModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsHelpModalVisible(false)}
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
              <View style={styles.helpTitleWrap}>
                <Info size={20} color={colors.primary} />
                <Text style={[styles.modalTitle, { color: colors.textPrimary, marginLeft: 8 }]}>
                  How Scanning Works
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setIsHelpModalVisible(false)}
                style={styles.modalCloseBtn}
              >
                <X size={18} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 320 }} showsVerticalScrollIndicator={false}>
              <View style={styles.helpSection}>
                <Text style={[styles.helpSectionHeading, { color: colors.textPrimary }]}>
                  1. Open Food Facts Integration
                </Text>
                <Text style={[styles.helpSectionText, { color: colors.textSecondary }]}>
                  CookVerse retrieves real-time product ingredients, nutritional information, allergens, and categories from Open Food Facts, a global collaborative database.
                </Text>
              </View>

              <View style={styles.helpSection}>
                <Text style={[styles.helpSectionHeading, { color: colors.textPrimary }]}>
                  2. Scanning Tips
                </Text>
                <Text style={[styles.helpSectionText, { color: colors.textSecondary }]}>
                  • Ensure adequate lighting and hold the packaging steady.{"\n"}
                  • Flatten crinkled wrappers for smooth barcode lines.{"\n"}
                  • For glossy surfaces, toggle the flashlight off to minimize glare.
                </Text>
              </View>

              <View style={styles.helpSection}>
                <Text style={[styles.helpSectionHeading, { color: colors.textPrimary }]}>
                  3. Accuracy & Safety
                </Text>
                <Text style={[styles.helpSectionText, { color: colors.textSecondary }]}>
                  Always verify critical allergen warnings on the physical packaging. Formulations may vary across manufacturing batches and countries.
                </Text>
              </View>
            </ScrollView>

            <TouchableOpacity
              activeOpacity={0.88}
              onPress={() => setIsHelpModalVisible(false)}
              style={[styles.modalSubmitBtn, { backgroundColor: colors.primary, marginTop: 16 }]}
            >
              <Text style={styles.modalSubmitBtnText}>Got it</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  }
}

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// ─────────────────────────────────────────────────────────────
// STYLES
// ─────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  homeScrollView: {
    flex: 1,
  },
  homeScrollContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 40,
  },

  // Header (Screen 1)
  homeHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  homeHeaderCenter: {
    flex: 1,
    marginHorizontal: 12,
  },
  homeHeaderTitle: {
    fontSize: 20,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  homeHeaderSubtitle: {
    fontSize: 12,
    fontWeight: "500",
    marginTop: 2,
    lineHeight: 16,
  },
  headerIconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },

  // Mode Selector (Screen 1)
  modeSelectorWrap: {
    flexDirection: "row",
    borderRadius: 14,
    padding: 4,
    borderWidth: 1,
    marginBottom: 20,
  },
  modeTabBtn: {
    flex: 1,
    paddingVertical: 9,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
  },
  modeTabBtnActive: {
    shadowColor: "#FF7200",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 3,
  },
  modeTabText: {
    fontSize: 13,
    fontWeight: "700",
  },
  modeTabTextActive: {
    color: "#FFFFFF",
    fontWeight: "800",
  },

  // Hero Card (Screen 1)
  heroCard: {
    borderRadius: 22,
    padding: 24,
    alignItems: "center",
    borderWidth: 1,
    marginBottom: 16,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 4,
  },
  mascotWrap: {
    width: 170,
    height: 170,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  mascotImg: {
    width: "100%",
    height: "100%",
  },
  heroCardTitle: {
    fontSize: 20,
    fontWeight: "800",
    letterSpacing: -0.2,
    marginBottom: 6,
    textAlign: "center",
  },
  heroCardSubtitle: {
    fontSize: 13,
    fontWeight: "500",
    textAlign: "center",
    lineHeight: 18,
    marginBottom: 20,
    paddingHorizontal: 8,
  },
  startCamBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: 30,
    width: "100%",
    gap: 8,
    shadowColor: "#FF7200",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 5,
  },
  startCamBtnText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
  },

  // Secondary Actions (Screen 1)
  secondaryActionsRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 26,
  },
  secondaryActionCard: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 13,
    paddingHorizontal: 12,
    borderRadius: 14,
    borderWidth: 1,
    gap: 8,
  },
  secondaryActionCardText: {
    fontSize: 13,
    fontWeight: "700",
  },

  // Label Mode Styles
  labelModeIconWrap: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  labelTextInput: {
    width: "100%",
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    fontSize: 13,
    textAlignVertical: "top",
    minHeight: 100,
  },
  labelUploadBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 10,
    width: "100%",
    gap: 8,
  },
  labelUploadBtnText: {
    fontSize: 13,
    fontWeight: "700",
  },
  labelResultBox: {
    marginTop: 16,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    width: "100%",
  },
  labelResultTitle: {
    fontSize: 14,
    fontWeight: "800",
    marginBottom: 6,
  },
  labelResultDesc: {
    fontSize: 12,
    lineHeight: 16,
  },
  labelResultNote: {
    fontSize: 12,
    fontWeight: "600",
    marginTop: 6,
  },
  allergensRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  allergenChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: "rgba(239, 68, 68, 0.15)",
  },
  allergenChipText: {
    color: "#EF4444",
    fontSize: 11,
    fontWeight: "700",
  },

  // Manual Mode Inline
  manualInputInline: {
    width: "100%",
    borderRadius: 14,
    borderWidth: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    fontWeight: "700",
    textAlign: "center",
    letterSpacing: 1.5,
  },
  quickChipsTitle: {
    fontSize: 12,
    fontWeight: "600",
    marginTop: 18,
    marginBottom: 8,
    alignSelf: "flex-start",
  },
  quickChipsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    width: "100%",
  },
  quickChipBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
  },
  quickChipText: {
    fontSize: 12,
    fontWeight: "700",
  },

  // Recent Scans (Screen 1)
  recentScansHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  recentScansTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  recentScansTitle: {
    fontSize: 16,
    fontWeight: "800",
    letterSpacing: -0.2,
  },
  viewAllBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    paddingVertical: 4,
  },
  viewAllText: {
    fontSize: 12,
    fontWeight: "600",
  },
  recentScansScrollList: {
    paddingRight: 20,
    gap: 12,
  },
  recentProductCard: {
    width: 96,
    borderRadius: 14,
    padding: 8,
    alignItems: "center",
    borderWidth: 1,
  },
  recentThumbWrap: {
    width: 80,
    height: 70,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
    overflow: "hidden",
  },
  recentThumbImg: {
    width: "85%",
    height: "85%",
  },
  recentProductName: {
    fontSize: 11,
    fontWeight: "700",
    textAlign: "center",
    width: "100%",
  },
  recentProductTime: {
    fontSize: 10,
    fontWeight: "500",
    marginTop: 2,
  },
  recentScansEmptyCard: {
    borderRadius: 14,
    padding: 20,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    gap: 8,
  },
  recentScansEmptyText: {
    fontSize: 12,
    fontWeight: "500",
    textAlign: "center",
  },

  // ── CAMERA VIEWFINDER (Screen 2) ──
  cameraFullContainer: {
    flex: 1,
    backgroundColor: "#000000",
  },
  cameraOverlayTop: {
    backgroundColor: "rgba(0, 0, 0, 0.72)",
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  cameraHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 8,
    marginBottom: 14,
  },
  cameraHeaderTitle: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "800",
  },
  cameraRoundBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  cameraModeSelector: {
    flexDirection: "row",
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    borderRadius: 12,
    padding: 3,
  },
  cameraModeTab: {
    flex: 1,
    paddingVertical: 7,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 9,
  },
  cameraModeTabActive: {
    backgroundColor: "#FF7200",
  },
  cameraModeText: {
    color: "rgba(255, 255, 255, 0.75)",
    fontSize: 12,
    fontWeight: "700",
  },
  cameraModeTextActive: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "800",
  },
  viewfinderCenterWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  viewfinderBox: {
    width: FRAME_WIDTH,
    height: FRAME_HEIGHT,
    position: "relative",
  },
  cornerBracket: {
    position: "absolute",
    width: 26,
    height: 26,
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
    shadowColor: "#FF7200",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 6,
  },
  instructionBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: "rgba(0, 0, 0, 0.75)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.15)",
    marginTop: 24,
    gap: 7,
  },
  orangeDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: "#FF7200",
  },
  instructionBadgeText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },
  cameraOverlayBottom: {
    backgroundColor: "rgba(0, 0, 0, 0.72)",
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 24,
  },
  cameraControlsBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  cameraSquareActionBtn: {
    width: 50,
    height: 50,
    borderRadius: 16,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  cameraShutterBtn: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#FF7200",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.45,
    shadowRadius: 10,
    elevation: 8,
  },
  barcodeIconWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  stripe: {
    backgroundColor: "#FFFFFF",
    borderRadius: 1,
  },

  // ── PROCESSING SCREEN (Screen 3) ──
  processingHeader: {
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  processingCenterWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 28,
  },
  processingRingContainer: {
    width: 170,
    height: 170,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 26,
    position: "relative",
  },
  processingRotatingRing: {
    position: "absolute",
    width: 170,
    height: 170,
    borderRadius: 85,
    borderWidth: 3.5,
  },
  processingThumbCard: {
    width: 124,
    height: 124,
    borderRadius: 24,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  processingThumbImg: {
    width: "100%",
    height: "100%",
  },
  processingTitle: {
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: -0.3,
    marginBottom: 8,
    textAlign: "center",
  },
  processingSubtitle: {
    fontSize: 13,
    fontWeight: "500",
    textAlign: "center",
    lineHeight: 18,
    marginBottom: 28,
    paddingHorizontal: 10,
  },
  processingStepsWrap: {
    width: "100%",
    gap: 14,
    marginBottom: 34,
    paddingHorizontal: 12,
  },
  processingStepRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  stepIconCompleted: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "rgba(16, 185, 129, 0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  stepIconCurrent: {
    width: 22,
    height: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  stepIconPending: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
  },
  processingStepText: {
    fontSize: 13.5,
  },
  cancelBtn: {
    paddingVertical: 12,
    paddingHorizontal: 36,
    borderRadius: 24,
    borderWidth: 1,
  },
  cancelBtnText: {
    fontSize: 14,
    fontWeight: "700",
  },

  // ── NOT FOUND STATE ──
  notFoundCenterWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 28,
  },
  notFoundIconCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },
  notFoundTitle: {
    fontSize: 22,
    fontWeight: "800",
    marginBottom: 8,
    textAlign: "center",
  },
  notFoundSubtitle: {
    fontSize: 13,
    fontWeight: "500",
    textAlign: "center",
    lineHeight: 18,
    marginBottom: 16,
  },
  barcodePill: {
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
  },
  barcodePillText: {
    fontSize: 15,
    fontWeight: "800",
    letterSpacing: 1,
  },
  primaryActionBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 26,
    width: "100%",
    gap: 8,
  },
  primaryActionBtnText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },
  secondaryActionBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 13,
    paddingHorizontal: 24,
    borderRadius: 26,
    borderWidth: 1,
    width: "100%",
    marginTop: 10,
    gap: 8,
  },
  secondaryActionBtnText: {
    fontSize: 14,
    fontWeight: "700",
  },

  // ── MODALS ──
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.75)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 22,
  },
  modalCard: {
    width: "100%",
    borderRadius: 22,
    padding: 22,
    borderWidth: 1,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 8,
  },
  modalHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  helpTitleWrap: {
    flexDirection: "row",
    alignItems: "center",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "800",
  },
  modalCloseBtn: {
    padding: 4,
  },
  modalDesc: {
    fontSize: 13,
    fontWeight: "500",
    lineHeight: 18,
    marginBottom: 16,
  },
  modalBarcodeTextInput: {
    width: "100%",
    borderRadius: 14,
    borderWidth: 1,
    paddingVertical: 13,
    paddingHorizontal: 16,
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: 2,
    textAlign: "center",
    marginBottom: 16,
  },
  sampleChipsLabel: {
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 8,
  },
  sampleChipsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 20,
  },
  chipBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
  },
  chipBtnActive: {
    borderColor: "#FF7200",
  },
  chipBtnText: {
    fontSize: 12,
    fontWeight: "700",
  },
  modalSubmitBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: 26,
    width: "100%",
    gap: 8,
  },
  modalSubmitBtnText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },
  helpSection: {
    marginBottom: 14,
  },
  helpSectionHeading: {
    fontSize: 13.5,
    fontWeight: "800",
    marginBottom: 4,
  },
  helpSectionText: {
    fontSize: 12,
    lineHeight: 17,
  },
});

import React, { useState, useEffect, useRef, Component, ErrorInfo, ReactNode } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { CameraView, useCameraPermissions } from "expo-camera";
import {
  ArrowLeft,
  Camera,
  Keyboard,
  Zap,
  ZapOff,
  HelpCircle,
  Image as ImageIcon,
  AlertTriangle,
} from "lucide-react-native";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const FRAME_WIDTH = Math.min(SCREEN_WIDTH * 0.78, 300);
const FRAME_HEIGHT = 190;

interface LiveCameraViewfinderProps {
  isTorchOn: boolean;
  onToggleTorch: () => void;
  onStopCamera: () => void;
  onBarcodeScanned: (result: { data: string }) => void;
  onPickImage: () => void;
  onOpenManualModal: () => void;
  onOpenHelpModal: () => void;
  onSwitchMode: (mode: "barcode" | "label" | "manual") => void;
}

// ─────────────────────────────────────────────────────────────
// ERROR BOUNDARY FOR HARDWARE RESILIENCE
// ─────────────────────────────────────────────────────────────
interface ErrorBoundaryProps {
  children: ReactNode;
  onFallbackManual: () => void;
  onClose: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

class CameraErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: "" };
  }

  static getDerivedStateFromError(error: any): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || "Camera failed to initialize",
    };
  }

  componentDidCatch(error: any, info: ErrorInfo) {
    console.warn("Camera encountered an error:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <SafeAreaView style={styles.errorContainer} edges={["top", "bottom"]}>
          <View style={styles.errorContent}>
            <View style={styles.errorIconCircle}>
              <AlertTriangle size={36} color="#EF4444" />
            </View>
            <Text style={styles.errorTitle}>Camera Unavailable</Text>
            <Text style={styles.errorSubtitle}>
              Unable to access the camera hardware on this device. You can enter the product barcode manually to view full ingredient and nutrition details.
            </Text>

            <TouchableOpacity
              activeOpacity={0.88}
              onPress={this.props.onFallbackManual}
              style={styles.errorPrimaryBtn}
            >
              <Keyboard size={18} color="#FFFFFF" />
              <Text style={styles.errorPrimaryBtnText}>Enter Barcode Manually</Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={this.props.onClose}
              style={styles.errorSecondaryBtn}
            >
              <Text style={styles.errorSecondaryBtnText}>Back to Scanner</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      );
    }
    return this.props.children;
  }
}

// ─────────────────────────────────────────────────────────────
// INNER CAMERA VIEWFINDER COMPONENT
// ─────────────────────────────────────────────────────────────
function InnerCameraViewfinder({
  isTorchOn,
  onToggleTorch,
  onStopCamera,
  onBarcodeScanned,
  onPickImage,
  onOpenManualModal,
  onOpenHelpModal,
  onSwitchMode,
}: LiveCameraViewfinderProps) {
  const [permission, requestPermission] = useCameraPermissions();
  const laserAnim = useRef(new Animated.Value(0)).current;

  // Ask for permission automatically on first launch if not granted
  useEffect(() => {
    if (permission && !permission.granted && permission.canAskAgain) {
      requestPermission();
    }
  }, [permission]);

  // Laser scanner animation
  useEffect(() => {
    const anim = Animated.loop(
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
    return () => {
      anim.stop();
    };
  }, []);

  // 1. Permission Loading State
  if (!permission) {
    return (
      <View style={styles.permissionContainer}>
        <ActivityIndicator size="large" color="#FF7200" />
        <Text style={styles.permissionText}>Initializing camera...</Text>
      </View>
    );
  }

  // 2. Permission Denied State
  if (!permission.granted) {
    return (
      <SafeAreaView style={styles.permissionContainer} edges={["top", "bottom"]}>
        <View style={styles.permHeaderRow}>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={onStopCamera}
            style={styles.cameraRoundBtn}
          >
            <ArrowLeft size={20} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.cameraHeaderTitle}>Camera Permission</Text>
          <View style={{ width: 40 }} />
        </View>

        <View style={styles.permContent}>
          <View style={styles.permIconCircle}>
            <Camera size={40} color="#FF7200" strokeWidth={2.2} />
          </View>

          <Text style={styles.permTitle}>Camera Access Required</Text>
          <Text style={styles.permSubtitle}>
            CookVerse requires camera access to scan barcodes on food packaging and instantly decode ingredients.
          </Text>

          <TouchableOpacity
            activeOpacity={0.88}
            onPress={() => requestPermission()}
            style={styles.permGrantBtn}
          >
            <Camera size={18} color="#FFFFFF" strokeWidth={2.4} />
            <Text style={styles.permGrantBtnText}>Allow Camera Access</Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => {
              onStopCamera();
              onOpenManualModal();
            }}
            style={styles.permManualBtn}
          >
            <Keyboard size={18} color="#FFFFFF" />
            <Text style={styles.permManualBtnText}>Enter Barcode Manually</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // 3. Permission Granted — Live Camera Viewfinder
  return (
    <View style={styles.cameraFullContainer}>
      {/* Live Camera View */}
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        enableTorch={isTorchOn}
        barcodeScannerSettings={{
          barcodeTypes: ["ean13", "ean8", "upc_a", "upc_e", "code128", "code39", "qr"],
        }}
        onBarcodeScanned={onBarcodeScanned}
      />

      {/* Top Dark Overlay Header with Mode Tabs */}
      <SafeAreaView style={styles.cameraOverlayTop} edges={["top"]}>
        <View style={styles.cameraHeaderRow}>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={onStopCamera}
            style={styles.cameraRoundBtn}
          >
            <ArrowLeft size={20} color="#FFFFFF" />
          </TouchableOpacity>

          <Text style={styles.cameraHeaderTitle}>Ingredient Scanner</Text>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={onOpenHelpModal}
            style={styles.cameraRoundBtn}
          >
            <HelpCircle size={18} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        {/* Mode Selector */}
        <View style={styles.cameraModeSelector}>
          <TouchableOpacity
            activeOpacity={0.85}
            style={[styles.cameraModeTab, styles.cameraModeTabActive]}
          >
            <Text style={styles.cameraModeTextActive}>Barcode</Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => onSwitchMode("label")}
            style={styles.cameraModeTab}
          >
            <Text style={styles.cameraModeText}>Label</Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => onSwitchMode("manual")}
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

        {/* Instruction Badge */}
        <View style={styles.instructionBadge}>
          <View style={styles.orangeDot} />
          <Text style={styles.instructionBadgeText}>
            Align the barcode within the frame
          </Text>
        </View>
      </View>

      {/* Bottom Dark Overlay with Controls Bar */}
      <SafeAreaView style={styles.cameraOverlayBottom} edges={["bottom"]}>
        <View style={styles.cameraControlsBar}>
          {/* Gallery Upload Button */}
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={onPickImage}
            style={styles.cameraSquareActionBtn}
          >
            <ImageIcon size={22} color="#FFFFFF" />
          </TouchableOpacity>

          {/* Center Orange Shutter Scan Button */}
          <TouchableOpacity
            activeOpacity={0.88}
            onPress={onOpenManualModal}
            style={styles.cameraShutterBtn}
          >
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
            onPress={onToggleTorch}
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
    </View>
  );
}

// ─────────────────────────────────────────────────────────────
// EXPORTED PROTECTED COMPONENT
// ─────────────────────────────────────────────────────────────
export default function LiveCameraViewfinder(props: LiveCameraViewfinderProps) {
  return (
    <CameraErrorBoundary
      onFallbackManual={() => {
        props.onStopCamera();
        props.onOpenManualModal();
      }}
      onClose={props.onStopCamera}
    >
      <InnerCameraViewfinder {...props} />
    </CameraErrorBoundary>
  );
}

// ─────────────────────────────────────────────────────────────
// STYLES
// ─────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  cameraFullContainer: {
    flex: 1,
    backgroundColor: "#000000",
  },
  permissionContainer: {
    flex: 1,
    backgroundColor: "#12100E",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  permHeaderRow: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  permContent: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    maxWidth: 320,
  },
  permIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "rgba(255, 114, 0, 0.15)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "rgba(255, 114, 0, 0.3)",
  },
  permTitle: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "800",
    textAlign: "center",
    marginBottom: 10,
  },
  permSubtitle: {
    color: "#A89C8F",
    fontSize: 13,
    lineHeight: 19,
    textAlign: "center",
    marginBottom: 28,
  },
  permGrantBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#FF7200",
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 25,
    width: "100%",
    marginBottom: 12,
  },
  permGrantBtnText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
  },
  permManualBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#201B17",
    paddingVertical: 13,
    paddingHorizontal: 24,
    borderRadius: 25,
    width: "100%",
    borderWidth: 1,
    borderColor: "#302822",
  },
  permManualBtnText: {
    color: "#E2D9CF",
    fontSize: 14,
    fontWeight: "700",
  },
  permissionText: {
    color: "#E2D9CF",
    fontSize: 14,
    fontWeight: "600",
    marginTop: 14,
  },

  // Error boundary styles
  errorContainer: {
    flex: 1,
    backgroundColor: "#12100E",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
  },
  errorContent: {
    alignItems: "center",
    maxWidth: 320,
  },
  errorIconCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: "rgba(239, 68, 68, 0.15)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
    borderWidth: 1,
    borderColor: "rgba(239, 68, 68, 0.3)",
  },
  errorTitle: {
    color: "#FFFFFF",
    fontSize: 19,
    fontWeight: "800",
    marginBottom: 8,
    textAlign: "center",
  },
  errorSubtitle: {
    color: "#A89C8F",
    fontSize: 13,
    lineHeight: 18,
    textAlign: "center",
    marginBottom: 24,
  },
  errorPrimaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#FF7200",
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 25,
    width: "100%",
    marginBottom: 12,
  },
  errorPrimaryBtnText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },
  errorSecondaryBtn: {
    paddingVertical: 12,
    alignItems: "center",
  },
  errorSecondaryBtnText: {
    color: "#A89C8F",
    fontSize: 13,
    fontWeight: "600",
  },

  // Viewfinder overlay styles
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

  // Reticle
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

  // Controls bar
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
    backgroundColor: "#FF7200",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#FF7200",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.45,
    shadowRadius: 8,
    elevation: 6,
  },
  barcodeIconWrap: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
  },
  stripe: {
    backgroundColor: "#FFFFFF",
    borderRadius: 1.5,
  },
});

import React, { useState, useEffect, useRef } from "react";
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
} from "react-native";
import {
  Sparkles,
  Send,
  X,
  Bot,
  User,
  Info,
  ShieldCheck,
  AlertTriangle,
  RotateCcw,
} from "lucide-react-native";
import { useTheme } from "../../context/ThemeContext";
import { productService } from "../../services/productService";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

const SUGGESTED_QUESTIONS = [
  "Is this product a good choice for my daily goals?",
  "What do the food additives in this ingredient list do?",
  "How much of my daily sugar does this serving represent?",
  "Is this suitable as a post-workout recovery food?",
];

interface ChatMessage {
  id: string;
  sender: "ai" | "user";
  text: string;
  time: Date;
  isInitial?: boolean;
}

interface NutritionAiModalProps {
  visible: boolean;
  onClose: () => void;
  product: any;
  healthGoals?: string[];
}

export default function NutritionAiModal({
  visible,
  onClose,
  product,
  healthGoals = [],
}: NutritionAiModalProps) {
  const { colors, isDark } = useTheme();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const activeProductKeyRef = useRef<string | null>(null);
  const scrollViewRef = useRef<ScrollView>(null);

  const prodName = product?.name || product?.productName || "Food Product";
  const brandName = product?.brand || "CookVerse Catalog";

  // When modal opens for a new product, trigger automatic initial analysis
  useEffect(() => {
    if (!visible || !product) return;

    const currentKey = String(product.barcode || product.id || prodName);
    if (activeProductKeyRef.current !== currentKey) {
      activeProductKeyRef.current = currentKey;
      setMessages([]);
      handleAutoInitialAnalysis();
    }
  }, [visible, product]);

  const handleAutoInitialAnalysis = async () => {
    setLoading(true);
    const goals = healthGoals.length > 0 ? healthGoals : ["General Healthy Eating"];
    const autoPrompt = `Please give me a complete, personalized nutrition analysis for ${prodName}. Summarize its calories and macros per serving, check for additives or allergens, evaluate whether it aligns with my health goals (${goals.join(", ")}), and provide practical tips.`;

    try {
      const res = await productService.askProductNutrition({
        product,
        userQuestion: autoPrompt,
        healthGoals: goals,
      });

      if (res && res.success && res.answer) {
        setMessages([
          {
            id: `ai-${Date.now()}`,
            sender: "ai",
            text: res.answer,
            time: new Date(),
            isInitial: true,
          },
        ]);
      } else {
        setMessages([
          {
            id: `ai-${Date.now()}`,
            sender: "ai",
            text: `Hello! I have loaded all the packaging details for **${prodName}** (${brandName}).\n\nAsk me anything about its ingredients, calories, macros, or how it fits into your daily nutrition goals!`,
            time: new Date(),
            isInitial: true,
          },
        ]);
      }
    } catch {
      setMessages([
        {
          id: `ai-${Date.now()}`,
          sender: "ai",
          text: `Hello! I have loaded all packaging details for **${prodName}** (${brandName}).\n\nAsk me anything about its ingredients, calories, macros, or dietary impact!`,
          time: new Date(),
          isInitial: true,
        },
      ]);
    } finally {
      setLoading(false);
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  };

  const handleSend = async (textToSend?: string) => {
    const q = (textToSend || question).trim();
    if (!q || loading) return;

    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      sender: "user",
      text: q,
      time: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setQuestion("");
    setLoading(true);

    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 50);

    try {
      const res = await productService.askProductNutrition({
        product,
        userQuestion: q,
        healthGoals,
      });

      if (res && res.success && res.answer) {
        setMessages((prev) => [
          ...prev,
          {
            id: `ai-${Date.now()}`,
            sender: "ai",
            text: res.answer,
            time: new Date(),
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: `ai-${Date.now()}`,
            sender: "ai",
            text: "I couldn't process that question right now. Please try asking again.",
            time: new Date(),
          },
        ]);
      }
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          sender: "ai",
          text: err.message || "Failed to reach AI Nutritionist. Please check your connection.",
          time: new Date(),
        },
      ]);
    } finally {
      setLoading(false);
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.overlay}
      >
        <View
          style={[
            styles.container,
            {
              backgroundColor: isDark ? "#171412" : "#FFFDFC",
              borderColor: isDark ? "rgba(255, 255, 255, 0.1)" : "#EBE3D7",
            },
          ]}
        >
          {/* Header */}
          <View
            style={[
              styles.header,
              { borderBottomColor: isDark ? "rgba(255, 255, 255, 0.08)" : "#EFE6D9" },
            ]}
          >
            <View style={styles.headerLeft}>
              <View style={[styles.aiIconBadge, { backgroundColor: colors.primary }]}>
                <Bot size={18} color="#FFFFFF" />
              </View>
              <View style={{ flex: 1 }}>
                <View style={styles.titleRow}>
                  <Text style={[styles.title, { color: colors.textPrimary }]}>
                    AI Nutrition Assistant
                  </Text>
                  <View style={styles.sparkleTag}>
                    <Sparkles size={11} color="#A855F7" />
                    <Text style={styles.sparkleTagText}>Gemini AI</Text>
                  </View>
                </View>
                <Text
                  style={[styles.subtitle, { color: colors.textSecondary }]}
                  numberOfLines={1}
                >
                  Answering for: {prodName}
                </Text>
              </View>
            </View>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={onClose}
              style={[
                styles.closeBtn,
                { backgroundColor: isDark ? "rgba(255, 255, 255, 0.06)" : "#F0E8DC" },
              ]}
            >
              <X size={18} color={colors.textPrimary} />
            </TouchableOpacity>
          </View>

          {/* Educational Disclaimer Banner */}
          <View
            style={[
              styles.disclaimerBanner,
              {
                backgroundColor: isDark ? "rgba(255, 146, 46, 0.08)" : "#FFF7ED",
                borderColor: isDark ? "rgba(255, 146, 46, 0.2)" : "#FFEDD5",
              },
            ]}
          >
            <Info size={14} color={colors.primary} style={{ marginTop: 1 }} />
            <Text
              style={[
                styles.disclaimerText,
                { color: isDark ? "rgba(255, 255, 255, 0.75)" : "#9A3412" },
              ]}
            >
              AI explanations are educational based on label data and do not constitute clinical dietary advice.
            </Text>
          </View>

          {/* Conversation Messages */}
          <ScrollView
            ref={scrollViewRef}
            style={styles.messageList}
            contentContainerStyle={styles.messageListContent}
            keyboardShouldPersistTaps="handled"
          >
            {messages.map((m) => {
              const isAi = m.sender === "ai";
              return (
                <View
                  key={m.id}
                  style={[
                    styles.messageRow,
                    isAi ? styles.aiMessageRow : styles.userMessageRow,
                  ]}
                >
                  {isAi && (
                    <View style={[styles.avatarCircle, { backgroundColor: colors.primary }]}>
                      <Bot size={13} color="#FFFFFF" />
                    </View>
                  )}

                  <View
                    style={[
                      styles.messageBubble,
                      isAi
                        ? [
                            styles.aiBubble,
                            {
                              backgroundColor: isDark ? "#231F1C" : "#F4ECE1",
                              borderColor: isDark ? "rgba(255, 255, 255, 0.08)" : "#E9DEC\-",
                            },
                          ]
                        : [
                            styles.userBubble,
                            { backgroundColor: colors.primary },
                          ],
                    ]}
                  >
                    <Text
                      style={[
                        styles.messageText,
                        {
                          color: isAi
                            ? isDark
                              ? "#F3F0EA"
                              : "#1C1917"
                            : "#FFFFFF",
                        },
                      ]}
                    >
                      {m.text}
                    </Text>
                  </View>

                  {!isAi && (
                    <View
                      style={[
                        styles.avatarCircle,
                        { backgroundColor: isDark ? "#3A3530" : "#D7CCC8" },
                      ]}
                    >
                      <User size={13} color={colors.textPrimary} />
                    </View>
                  )}
                </View>
              );
            })}

            {loading && (
              <View style={[styles.messageRow, styles.aiMessageRow]}>
                <View style={[styles.avatarCircle, { backgroundColor: colors.primary }]}>
                  <Bot size={13} color="#FFFFFF" />
                </View>
                <View
                  style={[
                    styles.messageBubble,
                    styles.aiBubble,
                    {
                      backgroundColor: isDark ? "#231F1C" : "#F4ECE1",
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 8,
                    },
                  ]}
                >
                  <ActivityIndicator size="small" color={colors.primary} />
                  <Text style={[styles.messageText, { color: colors.textSecondary }]}>
                    AI Nutritionist is analyzing...
                  </Text>
                </View>
              </View>
            )}

            {/* Suggested Question Chips */}
            {messages.length <= 2 && !loading && (
              <View style={styles.suggestionsContainer}>
                <Text style={[styles.suggestionsTitle, { color: colors.textSecondary }]}>
                  Suggested Questions:
                </Text>
                {SUGGESTED_QUESTIONS.map((sq, i) => (
                  <TouchableOpacity
                    key={i}
                    activeOpacity={0.75}
                    onPress={() => handleSend(sq)}
                    style={[
                      styles.suggestionChip,
                      {
                        backgroundColor: isDark ? "rgba(255, 255, 255, 0.05)" : "#F2EBE0",
                        borderColor: isDark ? "rgba(255, 255, 255, 0.1)" : "#E2D7C7",
                      },
                    ]}
                  >
                    <Text style={[styles.suggestionChipText, { color: colors.textPrimary }]}>
                      {sq}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </ScrollView>

          {/* Input Area */}
          <View
            style={[
              styles.inputContainer,
              {
                borderTopColor: isDark ? "rgba(255, 255, 255, 0.08)" : "#EFE6D9",
                backgroundColor: isDark ? "#171412" : "#FFFDFC",
              },
            ]}
          >
            <TextInput
              style={[
                styles.textInput,
                {
                  backgroundColor: isDark ? "#231F1C" : "#F4ECE1",
                  color: colors.textPrimary,
                  borderColor: isDark ? "rgba(255, 255, 255, 0.08)" : "#E2D7C7",
                },
              ]}
              placeholder="Ask about ingredients, macros, or health..."
              placeholderTextColor={isDark ? "#8E8277" : "#A69B90"}
              value={question}
              onChangeText={setQuestion}
              onSubmitEditing={() => handleSend()}
              returnKeyType="send"
              editable={!loading}
            />

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => handleSend()}
              disabled={!question.trim() || loading}
              style={[
                styles.sendBtn,
                {
                  backgroundColor: question.trim() && !loading ? colors.primary : isDark ? "#282420" : "#E2D7C7",
                },
              ]}
            >
              <Send size={16} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.65)",
    justifyContent: "flex-end",
  },
  container: {
    height: SCREEN_HEIGHT * 0.85,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: 1,
    overflow: "hidden",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  aiIconBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
  },
  sparkleTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: "rgba(168, 85, 247, 0.15)",
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 10,
  },
  sparkleTagText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#A855F7",
  },
  subtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  disclaimerBanner: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderBottomWidth: 1,
  },
  disclaimerText: {
    fontSize: 11,
    lineHeight: 15,
    flex: 1,
  },
  messageList: {
    flex: 1,
  },
  messageListContent: {
    padding: 16,
    gap: 12,
  },
  messageRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
    marginVertical: 4,
  },
  aiMessageRow: {
    justifyContent: "flex-start",
  },
  userMessageRow: {
    justifyContent: "flex-end",
  },
  avatarCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  messageBubble: {
    maxWidth: "82%",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 18,
  },
  aiBubble: {
    borderBottomLeftRadius: 4,
    borderWidth: 1,
  },
  userBubble: {
    borderBottomRightRadius: 4,
  },
  messageText: {
    fontSize: 13.5,
    lineHeight: 20,
  },
  suggestionsContainer: {
    marginTop: 16,
    gap: 8,
  },
  suggestionsTitle: {
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 4,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  suggestionChip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 1,
  },
  suggestionChipText: {
    fontSize: 12.5,
    fontWeight: "500",
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
  },
  textInput: {
    flex: 1,
    height: 44,
    borderRadius: 22,
    paddingHorizontal: 16,
    fontSize: 14,
    borderWidth: 1,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
});

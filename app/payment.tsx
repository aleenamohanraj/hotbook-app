import { Colors } from '@/constants/theme';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { ChevronLeft, CreditCard, Landmark, Smartphone } from 'lucide-react-native';
import React, { useState } from 'react';
import { Platform, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const PAYMENT_MODES = [
    { id: 'upi', name: 'UPI', icon: Smartphone, subtitle: 'Google Pay, PhonePe, UPI ID' },
    { id: 'card', name: 'Credit / Debit Card', icon: CreditCard, subtitle: 'Visa, Mastercard, RuPay' },
    { id: 'netbanking', name: 'Net Banking', icon: Landmark, subtitle: 'All Indian Banks' },
];

export default function PaymentScreen() {
    const router = useRouter();
    const [selectedMode, setSelectedMode] = useState('upi');

    const handlePay = () => {
        // Simulate payment process
        router.replace('/booking-success');
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <ChevronLeft size={24} color={Colors.light.text} />
                </TouchableOpacity>
                <Text style={styles.title}>Payment</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView style={styles.content}>
                <View style={styles.amountCard}>
                    <Text style={styles.amountLabel}>Payable Amount</Text>
                    <Text style={styles.amount}>₹14,110</Text>
                </View>

                <Text style={styles.sectionTitle}>Select Payment Method</Text>

                {PAYMENT_MODES.map((mode) => (
                    <TouchableOpacity
                        key={mode.id}
                        style={[styles.paymentMode, selectedMode === mode.id && styles.selectedMode]}
                        onPress={() => setSelectedMode(mode.id)}
                        activeOpacity={0.7}
                    >
                        <View style={[styles.iconContainer, selectedMode === mode.id && styles.selectedIcon]}>
                            <mode.icon size={24} color={selectedMode === mode.id ? '#fff' : Colors.light.text} />
                        </View>
                        <View style={styles.modeInfo}>
                            <Text style={styles.modeName}>{mode.name}</Text>
                            <Text style={styles.modeSubtitle}>{mode.subtitle}</Text>
                        </View>
                        <View style={[styles.radio, selectedMode === mode.id && styles.radioActive]}>
                            {selectedMode === mode.id && <View style={styles.radioInner} />}
                        </View>
                    </TouchableOpacity>
                ))}

                <View style={styles.offerCard}>
                    <Text style={styles.offerText}>Get 10% cashback on UPI payments via PhonePe.</Text>
                </View>
            </ScrollView>

            <View style={styles.footer}>
                <TouchableOpacity
                    style={styles.payButton}
                    onPress={handlePay}
                >
                    <LinearGradient
                        colors={[Colors.primary, '#4f46e5']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.payBtnGradient}
                    >
                        <Text style={styles.payBtnText}>Pay Securely</Text>
                    </LinearGradient>
                </TouchableOpacity>
                <Text style={styles.securityText}>🛡️ 100% Secure Payments • PCI-DSS Compliant</Text>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8fafc',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingVertical: 15,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: Colors.light.border,
    },
    backButton: {
        padding: 8,
    },
    title: {
        fontSize: 18,
        fontWeight: 'bold',
        color: Colors.light.text,
    },
    content: {
        flex: 1,
        padding: 24,
    },
    amountCard: {
        backgroundColor: '#fff',
        padding: 24,
        borderRadius: 24,
        alignItems: 'center',
        marginBottom: 32,
        borderWidth: 1,
        borderColor: Colors.light.border,
    },
    amountLabel: {
        fontSize: 14,
        color: Colors.light.textMuted,
        marginBottom: 8,
    },
    amount: {
        fontSize: 32,
        fontWeight: 'bold',
        color: Colors.light.text,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: Colors.light.text,
        marginBottom: 16,
        marginLeft: 4,
    },
    paymentMode: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        padding: 18,
        borderRadius: 20,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: Colors.light.border,
    },
    selectedMode: {
        borderColor: Colors.primary,
        backgroundColor: 'rgba(99, 102, 241, 0.05)',
    },
    iconContainer: {
        width: 48,
        height: 48,
        borderRadius: 14,
        backgroundColor: Colors.light.surface,
        justifyContent: 'center',
        alignItems: 'center',
    },
    selectedIcon: {
        backgroundColor: Colors.primary,
    },
    modeInfo: {
        flex: 1,
        marginLeft: 16,
    },
    modeName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: Colors.light.text,
    },
    modeSubtitle: {
        fontSize: 12,
        color: Colors.light.textMuted,
        marginTop: 2,
    },
    radio: {
        width: 20,
        height: 20,
        borderRadius: 10,
        borderWidth: 2,
        borderColor: Colors.light.border,
        justifyContent: 'center',
        alignItems: 'center',
    },
    radioActive: {
        borderColor: Colors.primary,
    },
    radioInner: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: Colors.primary,
    },
    offerCard: {
        marginTop: 12,
        padding: 16,
        borderRadius: 16,
        backgroundColor: 'rgba(251, 191, 36, 0.1)',
        borderWidth: 1,
        borderColor: 'rgba(251, 191, 36, 0.2)',
    },
    offerText: {
        fontSize: 12,
        color: '#92400e',
        textAlign: 'center',
        fontWeight: '600',
    },
    footer: {
        padding: 24,
        backgroundColor: '#fff',
        borderTopWidth: 1,
        borderTopColor: Colors.light.border,
        paddingBottom: Platform.OS === 'ios' ? 40 : 24,
    },
    payButton: {
        borderRadius: 16,
        overflow: 'hidden',
        marginBottom: 16,
    },
    payBtnGradient: {
        height: 56,
        justifyContent: 'center',
        alignItems: 'center',
    },
    payBtnText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#fff',
    },
    securityText: {
        fontSize: 12,
        color: Colors.light.textMuted,
        textAlign: 'center',
    },
});

import { Colors } from '@/constants/theme';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { AlertCircle, CheckCircle2, ChevronLeft, FileText, Upload } from 'lucide-react-native';
import React, { useState } from 'react';
import { Platform, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function WebCheckInScreen() {
    const router = useRouter();
    const [docUploaded, setDocUploaded] = useState(false);

    const handleFinish = () => {
        if (!docUploaded) {
            alert('Please upload your ID Proof first');
            return;
        }
        router.replace('/(tabs)');
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <ChevronLeft size={24} color={Colors.light.text} />
                </TouchableOpacity>
                <Text style={styles.title}>Web Check-in</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView style={styles.content}>
                <View style={styles.stepInfo}>
                    <Text style={styles.stepTitle}>Step 1: Upload Documents</Text>
                    <Text style={styles.stepDesc}>Please upload a valid ID proof (Aadhar Card, PAN Card, or Passport) for all guests.</Text>
                </View>

                <TouchableOpacity
                    style={[styles.uploadBox, docUploaded && styles.uploadBoxSuccess]}
                    onPress={() => setDocUploaded(true)}
                >
                    {docUploaded ? (
                        <>
                            <CheckCircle2 size={48} color={Colors.accent} />
                            <Text style={styles.uploadTitle}>Aadhar_Card.jpg</Text>
                            <Text style={styles.uploadSubtitle}>Uploaded successfully</Text>
                        </>
                    ) : (
                        <>
                            <Upload size={48} color={Colors.primary} />
                            <Text style={styles.uploadTitle}>Tap to Upload ID Proof</Text>
                            <Text style={styles.uploadSubtitle}>Supports JPG, PNG, PDF (Max 5MB)</Text>
                        </>
                    )}
                </TouchableOpacity>

                <View style={styles.infoCard}>
                    <AlertCircle size={20} color={Colors.primary} />
                    <Text style={styles.infoText}>
                        Web check-in helps you save time at the hotel front desk. Your digital key will be ready upon arrival.
                    </Text>
                </View>

                <View style={styles.guestList}>
                    <Text style={styles.sectionTitle}>Guest Details</Text>
                    <View style={styles.guestItem}>
                        <FileText size={20} color={Colors.light.textMuted} />
                        <Text style={styles.guestName}>Amit Sharma (Primary)</Text>
                        {docUploaded ? (
                            <Text style={styles.statusDone}>Verified</Text>
                        ) : (
                            <Text style={styles.statusPending}>Pending</Text>
                        )}
                    </View>
                </View>
            </ScrollView>

            <View style={styles.footer}>
                <TouchableOpacity
                    style={styles.finishButton}
                    onPress={handleFinish}
                >
                    <LinearGradient
                        colors={[Colors.primary, '#4f46e5']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.btnGradient}
                    >
                        <Text style={styles.btnText}>Complete Check-in</Text>
                    </LinearGradient>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingVertical: 15,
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
    stepInfo: {
        marginBottom: 32,
    },
    stepTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: Colors.light.text,
        marginBottom: 8,
    },
    stepDesc: {
        fontSize: 14,
        color: Colors.light.textMuted,
        lineHeight: 22,
    },
    uploadBox: {
        height: 200,
        backgroundColor: Colors.light.surface,
        borderRadius: 24,
        borderWidth: 2,
        borderColor: Colors.light.border,
        borderStyle: 'dashed',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 32,
    },
    uploadBoxSuccess: {
        borderColor: Colors.accent,
        backgroundColor: 'rgba(16, 185, 129, 0.05)',
        borderStyle: 'solid',
    },
    uploadTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: Colors.light.text,
        marginTop: 16,
    },
    uploadSubtitle: {
        fontSize: 13,
        color: Colors.light.textMuted,
        marginTop: 4,
    },
    infoCard: {
        flexDirection: 'row',
        backgroundColor: 'rgba(99, 102, 241, 0.1)',
        padding: 16,
        borderRadius: 16,
        marginBottom: 32,
    },
    infoText: {
        flex: 1,
        marginLeft: 12,
        fontSize: 13,
        color: Colors.primary,
        lineHeight: 18,
        fontWeight: '500',
    },
    guestList: {
        marginBottom: 32,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: Colors.light.text,
        marginBottom: 16,
    },
    guestItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        backgroundColor: Colors.light.surface,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: Colors.light.border,
    },
    guestName: {
        flex: 1,
        fontSize: 14,
        fontWeight: '600',
        color: Colors.light.text,
        marginLeft: 12,
    },
    statusPending: {
        fontSize: 12,
        color: Colors.secondary,
        fontWeight: '700',
    },
    statusDone: {
        fontSize: 12,
        color: Colors.accent,
        fontWeight: '700',
    },
    footer: {
        padding: 24,
        paddingBottom: Platform.OS === 'ios' ? 40 : 24,
    },
    finishButton: {
        borderRadius: 16,
        overflow: 'hidden',
    },
    btnGradient: {
        height: 56,
        justifyContent: 'center',
        alignItems: 'center',
    },
    btnText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#fff',
    },
});

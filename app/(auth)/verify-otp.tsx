import { Colors } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ChevronLeft, Delete } from 'lucide-react-native';
import React, { useState } from 'react';
import { Image, Platform, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function VerifyOtpScreen() {
    const { phone } = useLocalSearchParams();
    const router = useRouter();
    const { verifyOtp } = useAuth();
    const [otp, setOtp] = useState('');
    const [error, setError] = useState('');

    const handleNext = async () => {
        if (otp.length < 4) {
            setError('Please enter 4-digit OTP');
            return;
        }
        try {
            const response = await verifyOtp(otp);
            if (response.profile_complete) {
                router.replace('/');
            } else {
                router.push('/details');
            }
        } catch (err: any) {
            setError(err.message || 'Invalid OTP');
        }
    };

    const handleNumberPress = (num: string) => {
        if (otp.length < 4) {
            setOtp(otp + num);
            setError('');
        }
    };

    const handleDelete = () => {
        setOtp(otp.slice(0, -1));
        setError('');
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.content}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <ChevronLeft size={24} color="#000" />
                </TouchableOpacity>

                <View style={styles.header}>
                    <View style={styles.textColumn}>
                        <Text style={styles.title}>Enter OTP{'\n'}Code send to</Text>
                        <Text style={styles.phoneText}>+{phone || '966 8129862588'}</Text>
                    </View>

                    {/* Requested Illustration Images */}
                    <View style={styles.illustrationContainer}>
                        {/* Bubble Image (Above) */}
                        <Image
                            source={require('../../assets/images/Group 33638.png')}
                            style={styles.bubbleImage}
                            resizeMode="contain"
                        />
                        {/* Main Illustration (Bottom) */}
                        <Image
                            source={require('../../assets/images/Group 33565.png')}
                            style={styles.illustrationImage}
                            resizeMode="contain"
                        />
                    </View>
                </View>

                <View style={styles.otpSection}>
                    <View style={styles.otpRow}>
                        {[0, 1, 2, 3].map((i) => (
                            <View key={i} style={[styles.otpBox, otp[i] && styles.otpBoxActive]}>
                                <Text style={styles.otpText}>{otp[i] || ''}</Text>
                                {otp.length === i && <View style={styles.cursor} />}
                            </View>
                        ))}
                    </View>
                    {error ? <Text style={styles.errorText}>{error}</Text> : null}

                    <View style={styles.resendSection}>
                        <Text style={styles.resendText}>Didn't receive OTP code ? </Text>
                        <TouchableOpacity>
                            <Text style={styles.resendLink}>Resend Code</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                <View style={styles.footer}>
                    <Text style={styles.termsText}>
                        By creating passcode you agree with our{'\n'}
                        <Text style={styles.linkText}>Terms & Conditions</Text> and <Text style={styles.linkText}>Privacy policy</Text>
                    </Text>

                    <TouchableOpacity
                        style={styles.nextBtn}
                        onPress={handleNext}
                    >
                        <Text style={styles.nextText}>Next</Text>
                    </TouchableOpacity>
                </View>
            </View>

            {/* Custom Keypad */}
            <View style={styles.keypad}>
                {[
                    { num: '1', letters: '' },
                    { num: '2', letters: 'ABC' },
                    { num: '3', letters: 'DEF' },
                    { num: '4', letters: 'GHI' },
                    { num: '5', letters: 'JKL' },
                    { num: '6', letters: 'MNO' },
                    { num: '7', letters: 'PQRS' },
                    { num: '8', letters: 'TUV' },
                    { num: '9', letters: 'WXYZ' },
                    { num: '', letters: '' },
                    { num: '0', letters: '' },
                    { num: 'delete', letters: '' }
                ].map((item, index) => (
                    <TouchableOpacity
                        key={index}
                        style={[styles.key, (item.num === '' && !item.letters) && { opacity: 0 }]}
                        onPress={() => {
                            if (item.num === 'delete') handleDelete();
                            else if (item.num !== '') handleNumberPress(item.num);
                        }}
                        disabled={item.num === '' && !item.letters}
                    >
                        {item.num === 'delete' ? (
                            <Delete size={24} color="#000" />
                        ) : (
                            <>
                                <Text style={styles.keyText}>{item.num}</Text>
                                <Text style={styles.keyLetterText}>{item.letters}</Text>
                            </>
                        )}
                    </TouchableOpacity>
                ))}
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.light.background,
    },
    content: {
        flex: 1,
        paddingHorizontal: 30,
        paddingTop: 20,
    },
    backBtn: {
        marginBottom: 30,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 30,
    },
    textColumn: {
        flex: 1,
    },
    title: {
        fontSize: 28,
        fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
        fontWeight: 'bold',
        color: '#000',
        lineHeight: 44,
        marginBottom: 8,
    },
    phoneText: {
        fontSize: 16,
        color: '#9CA3AF',
        marginBottom: 10,
    },
    otpSection: {
        width: '100%',
    },
    otpRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 15,
        marginBottom: 30,
    },
    otpBox: {
        width: 45,
        height: 55,
        backgroundColor: '#F5F5F5',
        borderRadius: 4,
        justifyContent: 'center',
        alignItems: 'center',
        position: 'relative',
    },
    otpBoxActive: {
        backgroundColor: '#F5F5F5',
        borderBottomWidth: 2,
        borderBottomColor: Colors.primary,
    },
    otpText: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#000',
    },
    cursor: {
        position: 'absolute',
        width: 1,
        height: 24,
        backgroundColor: '#9CA3AF',
    },
    errorText: {
        color: Colors.primary,
        fontSize: 12,
        marginTop: -10,
        marginBottom: 10,
    },
    resendSection: {
        flexDirection: 'column',
        alignItems: 'center',
        marginTop: 20,
    },
    resendText: {
        fontSize: 14,
        color: '#9CA3AF',
        marginBottom: 5,
    },
    resendLink: {
        fontSize: 14,
        color: Colors.primary,
        fontWeight: 'bold',
    },
    illustrationContainer: {
        width: 130,
        height: 160,
        position: 'relative',
        alignItems: 'flex-end',
    },
    bubbleImage: {
        width: 90,
        height: 50,
        position: 'absolute',
        top: -40,
        left: -60,
        zIndex: 5,
    },
    illustrationImage: {
        width: '90%',
        height: '90%',
        alignSelf: 'flex-end',
    },
    footer: {
        marginTop: 'auto',
        marginBottom: 20,
        alignItems: 'center',
    },
    termsText: {
        textAlign: 'center',
        fontSize: 13,
        color: '#9CA3AF',
        lineHeight: 20,
        marginBottom: 30,
    },
    linkText: {
        color: Colors.primary,
        fontWeight: 'bold',
    },
    nextBtn: {
        width: '100%',
        height: 60,
        backgroundColor: Colors.primary,
        borderRadius: 30,
        justifyContent: 'center',
        alignItems: 'center',
    },
    nextText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    keypad: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        backgroundColor: '#D1D5DB',
        paddingVertical: 10,
        paddingHorizontal: 5,
    },
    key: {
        width: '31%',
        margin: '1%',
        height: 48,
        backgroundColor: '#fff',
        borderRadius: 5,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 1,
        elevation: 2,
    },
    keyText: {
        fontSize: 22,
        color: '#000',
        fontWeight: '500',
    },
    keyLetterText: {
        fontSize: 10,
        color: '#000',
        fontWeight: '600',
        marginTop: -3,
    },
});

import { Colors } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'expo-router';
import { ChevronLeft, Delete } from 'lucide-react-native';
import React, { useState } from 'react';
import { Image, Platform, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function LoginScreen() {
    const [phoneNumber, setPhoneNumber] = useState('');
    const router = useRouter();
    const { login } = useAuth();

    const handleNext = async () => {
        if (phoneNumber.length < 10) {
            alert('Please enter a valid phone number');
            return;
        }
        await login(phoneNumber);
        router.push({
            pathname: '/verify-otp',
            params: { phone: phoneNumber }
        });
    };

    const handleNumberPress = (num: string) => {
        if (phoneNumber.length < 10) {
            setPhoneNumber(phoneNumber + num);
        }
    };

    const handleDelete = () => {
        setPhoneNumber(phoneNumber.slice(0, -1));
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.content}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <ChevronLeft size={24} color="#000" />
                </TouchableOpacity>

                <View style={styles.header}>
                    <View style={styles.textColumn}>
                        <Text style={styles.title}>Verify your{'\n'}Mobile number</Text>
                    </View>

                    {/* Requested Illustration Image */}
                    <View style={styles.illustrationContainer}>
                        <Image
                            source={require('../../assets/images/Group 33565.png')}
                            style={styles.illustrationImage}
                            resizeMode="contain"
                        />
                    </View>
                </View>

                <View style={styles.inputSection}>
                    <View style={styles.inputRow}>
                        <View style={styles.countryCode}>
                            <Text style={styles.countryText}>+91</Text>
                        </View>
                        <View style={styles.inputContainer}>
                            <Text style={[styles.inputText, !phoneNumber && styles.placeholder]}>
                                {phoneNumber || 'Enter number here'}
                            </Text>
                        </View>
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
        marginBottom: 40,
    },
    textColumn: {
        flex: 1,
    },
    title: {
        fontSize: 34,
        fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
        fontWeight: 'bold',
        color: '#000',
        lineHeight: 44,
    },
    inputSection: {
        marginBottom: 40,
    },
    inputRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    countryCode: {
        width: 60,
        height: 60,
        backgroundColor: '#F5F5F5',
        borderRadius: 4,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 10,
    },
    countryText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#000',
    },
    inputContainer: {
        flex: 1,
        height: 60,
        backgroundColor: '#F5F5F5',
        borderRadius: 4,
        justifyContent: 'center',
        paddingHorizontal: 20,
    },
    inputText: {
        fontSize: 16,
        color: '#000',
    },
    placeholder: {
        color: '#9CA3AF',
    },
    illustrationContainer: {
        width: 140,
        height: 140,
        position: 'relative',
    },
    illustrationImage: {
        width: '100%',
        height: '100%',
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

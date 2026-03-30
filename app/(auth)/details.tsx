import { Colors } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'expo-router';
import { ChevronLeft, Delete } from 'lucide-react-native';
import React, { useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, SafeAreaView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function DetailsScreen() {
    const [name, setName] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const router = useRouter();
    const { updateProfile, user } = useAuth();

    const handleNext = async () => {
        if (!name.trim()) {
            alert('Please enter your name');
            return;
        }
        if (isLoading) return;

        setIsLoading(true);
        try {
            await updateProfile({ name });
            router.replace('/');
        } catch (error: any) {
            alert(error.message || 'Failed to update profile');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1 }}
            >
                <View style={styles.content}>
                    <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                        <ChevronLeft size={24} color="#000" />
                    </TouchableOpacity>

                    <View style={styles.header}>
                        <View style={styles.textColumn}>
                            <Text style={styles.title}>Add Your{'\n'}Name</Text>

                            <View style={styles.inputContainer}>
                                <TextInput
                                    style={styles.input}
                                    placeholder="Enter your here"
                                    placeholderTextColor="#9CA3AF"
                                    value={name}
                                    onChangeText={setName}
                                    autoFocus
                                />
                            </View>
                        </View>

                        {/* Hand Holding Megaphone Image */}
                        <View style={styles.illustrationContainer}>
                            <Image
                                source={require('../../assets/images/Group 48096239.png')}
                                style={styles.megaphoneImage}
                                resizeMode="contain"
                            />
                        </View>
                    </View>

                    <View style={styles.footer}>
                        <Text style={styles.termsText}>
                            By creating passcode you agree with our{'\n'}
                            <Text style={styles.linkText}>Terms & Conditions</Text> and <Text style={styles.linkText}>Privacy policy</Text>
                        </Text>

                        <TouchableOpacity
                            style={[styles.nextBtn, isLoading && { opacity: 0.7 }]}
                            onPress={handleNext}
                            disabled={isLoading}
                        >
                            <Text style={styles.nextText}>{isLoading ? 'Saving...' : 'Next'}</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Custom Keypad (Mockup match) */}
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
                                if (item.num === 'delete') setName(name.slice(0, -1));
                                else if (item.num !== '') setName(name + item.num);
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
            </KeyboardAvoidingView>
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
        marginBottom: 50,
    },
    inputContainer: {
        height: 60,
        width: 300,
        backgroundColor: '#f5f5f5e3',
        borderRadius: 30,
        justifyContent: 'center',
        paddingHorizontal: 20,
    },
    input: {
        fontSize: 16,
        color: '#000',
    },
    illustrationContainer: {
        width: 140,
        height: 160,
        alignItems: 'flex-end',
    },
    megaphoneImage: {
        width: '80%',
        height: '80%',
        alignSelf: 'flex-end',
    },
    footer: {
        marginTop: 'auto',
        marginBottom: 40,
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

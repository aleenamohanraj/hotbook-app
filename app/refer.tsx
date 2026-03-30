import { Colors } from '@/constants/theme';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import React from 'react';
import {
    Dimensions,
    SafeAreaView,
    Share,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

const { width } = Dimensions.get('window');

const REFER_ILLUSTRATION = require('../assets/images/fi_5721085.png');

export default function ReferScreen() {
    const router = useRouter();

    const handleShare = async () => {
        try {
            await Share.share({
                message: 'Join Hotbook and get ₹1000 OFF on your first booking! Use my referral link: https://hotbook.com/refer/USER123',
            });
        } catch (error) {
            console.error(error);
        }
    };

    return (
        <View style={styles.container}>
            <LinearGradient
                colors={['#ffd6da', '#ffd6da', '#fff']}
                style={styles.gradientBg}
            >
                <SafeAreaView style={styles.safe}>
                    {/* Header */}
                    <View style={styles.header}>
                        <TouchableOpacity onPress={() => router.back()} style={styles.headerBtn}>
                            <ArrowLeft size={20} color="#000" />
                        </TouchableOpacity>
                        <Text style={styles.headerTitle}>Refer & Earn</Text>
                        <View style={{ width: 40 }} />
                    </View>

                    {/* Main Card */}
                    <View style={styles.content}>
                        <View style={styles.card}>
                            <Image
                                source={REFER_ILLUSTRATION}
                                style={styles.illustration}
                                contentFit="contain"
                            />

                            <Text style={styles.title}>Get Bonuses For Every Successful Invite.</Text>

                            <Text style={styles.subtitle}>
                                Invite A Friend To Hotbook, And When They Join, You Both Get <Text style={styles.rewardText}>₹1000 OFF 🎉</Text>
                            </Text>

                            <TouchableOpacity style={styles.buttonWrapper} onPress={handleShare}>
                                <LinearGradient
                                    colors={[Colors.primary, '#E11D48']}
                                    start={{ x: 0, y: 0 }}
                                    end={{ x: 1, y: 0 }}
                                    style={styles.button}
                                >
                                    <Text style={styles.buttonText}>Invite Your Friends</Text>
                                </LinearGradient>
                            </TouchableOpacity>
                        </View>
                    </View>
                </SafeAreaView>
            </LinearGradient>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    gradientBg: {
        flex: 1,
    },
    safe: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingVertical: 15,
    },
    headerBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#000',
    },
    content: {
        flex: 1,
        paddingHorizontal: 24,
        justifyContent: 'center',
        paddingBottom: 50,
    },
    card: {
        backgroundColor: '#fff',
        borderRadius: 30,
        padding: 30,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 20 },
        shadowOpacity: 0.1,
        shadowRadius: 30,
        elevation: 10,
    },
    illustration: {
        width: 200,
        height: 180,
        marginBottom: 20,
    },
    title: {
        fontSize: 20,
        fontWeight: '800',
        color: '#0D1B34',
        textAlign: 'center',
        marginBottom: 12,
        lineHeight: 28,
    },
    subtitle: {
        fontSize: 14,
        color: '#64748B',
        textAlign: 'center',
        lineHeight: 22,
        marginBottom: 30,
        paddingHorizontal: 10,
    },
    rewardText: {
        backgroundColor: '#FEE2E2',
        color: Colors.primary,
        fontWeight: '700',
        paddingHorizontal: 4,
    },
    buttonWrapper: {
        width: '100%',
    },
    button: {
        height: 56,
        borderRadius: 28,
        justifyContent: 'center',
        alignItems: 'center',
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '700',
    },
});

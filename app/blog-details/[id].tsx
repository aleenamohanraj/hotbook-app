import { Colors } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { BlogDetails, homeService } from '@/services/homeService';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Calendar, ChevronLeft, Heart, Share2 } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Dimensions,
    Platform,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

const { width } = Dimensions.get('window');

export default function BlogDetailsScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const { token } = useAuth();
    const [blog, setBlog] = useState<BlogDetails | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (id) {
            fetchBlogDetails();
        }
    }, [id]);

    const fetchBlogDetails = async () => {
        try {
            setIsLoading(true);
            const response = await homeService.getBlogDetails(id as string, token);
            if (response.success) {
                setBlog(response.blog);
            }
        } catch (error) {
            console.error('Failed to fetch blog details:', error);
        } finally {
            setIsLoading(false);
        }
    };

    if (isLoading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={Colors.primary} />
            </View>
        );
    }

    if (!blog) {
        return (
            <View style={styles.errorContainer}>
                <Text style={styles.errorText}>Blog post not found.</Text>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <Text style={styles.backBtnText}>Go Back</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false}>
                {/* Header Image */}
                <View style={styles.headerImageContainer}>
                    <Image
                        source={{ uri: blog.image }}
                        style={styles.headerImage}
                        contentFit="cover"
                    />
                    <SafeAreaView style={styles.headerOverlay}>
                        <View style={styles.topNav}>
                            <TouchableOpacity onPress={() => router.back()} style={styles.navBtn}>
                                <ChevronLeft size={24} color="#000" />
                            </TouchableOpacity>
                            <View style={styles.rightNav}>
                                <TouchableOpacity style={styles.navBtn}>
                                    <Share2 size={20} color="#000" />
                                </TouchableOpacity>
                                <TouchableOpacity style={[styles.navBtn, { marginLeft: 12 }]}>
                                    <Heart size={20} color="#000" />
                                </TouchableOpacity>
                            </View>
                        </View>
                    </SafeAreaView>
                </View>

                {/* Content */}
                <View style={styles.content}>
                    <View style={styles.metaRow}>
                        <View style={styles.categoryBadge}>
                            <Text style={styles.categoryText}>Travel Guide</Text>
                        </View>
                        <View style={styles.dateRow}>
                            <Calendar size={14} color="#94A3B8" style={{ marginRight: 4 }} />
                            <Text style={styles.dateText}>{blog.date}</Text>
                        </View>
                    </View>

                    <Text style={styles.title}>{blog.title}</Text>

                    <View style={styles.authorRow}>
                        <View style={styles.authorAvatar}>
                            <Text style={styles.authorInital}>H</Text>
                        </View>
                        <View>
                            <Text style={styles.authorName}>Hotbook Editor</Text>
                            <Text style={styles.readTime}>5 min read</Text>
                        </View>
                    </View>

                    <View style={styles.divider} />

                    <Text style={styles.description}>
                        {blog.description}
                    </Text>

                    <View style={{ height: 40 }} />
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    errorContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    errorText: {
        fontSize: 16,
        color: '#64748B',
        marginBottom: 20,
    },
    backBtn: {
        paddingHorizontal: 20,
        paddingVertical: 10,
        backgroundColor: Colors.primary,
        borderRadius: 8,
    },
    backBtnText: {
        color: '#fff',
        fontWeight: 'bold',
    },
    headerImageContainer: {
        width: width,
        height: 350,
        position: 'relative',
    },
    headerImage: {
        width: '100%',
        height: '100%',
    },
    headerOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
    },
    topNav: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingTop: Platform.OS === 'ios' ? 0 : 40,
    },
    navBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    rightNav: {
        flexDirection: 'row',
    },
    content: {
        flex: 1,
        padding: 24,
        backgroundColor: '#fff',
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
        marginTop: -30,
    },
    metaRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    categoryBadge: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        backgroundColor: '#F1F5F9',
        borderRadius: 20,
    },
    categoryText: {
        fontSize: 12,
        color: Colors.primary,
        fontWeight: 'bold',
    },
    dateRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    dateText: {
        fontSize: 12,
        color: '#94A3B8',
    },
    title: {
        fontSize: 24,
        fontWeight: '900',
        color: '#0F172A',
        lineHeight: 32,
        marginBottom: 20,
    },
    authorRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 20,
    },
    authorAvatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: Colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    authorInital: {
        color: '#fff',
        fontWeight: 'bold',
    },
    authorName: {
        fontSize: 14,
        fontWeight: '700',
        color: '#0F172A',
    },
    readTime: {
        fontSize: 12,
        color: '#94A3B8',
    },
    divider: {
        height: 1,
        backgroundColor: '#F1F5F9',
        marginBottom: 20,
    },
    description: {
        fontSize: 16,
        lineHeight: 26,
        color: '#334155',
    },
});

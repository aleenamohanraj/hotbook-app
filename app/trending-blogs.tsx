import { Colors } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { homeService } from '@/services/homeService';
import { useRouter } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function TrendingBlogsScreen() {
    const router = useRouter();
    const { token } = useAuth();
    const [blogs, setBlogs] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchBlogs();
    }, []);

    const fetchBlogs = async () => {
        try {
            setIsLoading(true);
            const response = await homeService.getHomeData(token);
            if (response.success && response.data.trending_blogs) {
                setBlogs(response.data.trending_blogs);
            }
        } catch (error) {
            console.error('Failed to fetch blogs:', error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <ChevronLeft size={28} color="#000" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Trending Blogs</Text>
                <View style={{ width: 44 }} />
            </View>

            {isLoading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={Colors.primary} />
                </View>
            ) : (
                <ScrollView contentContainerStyle={styles.scrollContent}>
                    {blogs.map((blog) => (
                        <TouchableOpacity
                            key={blog.id}
                            style={styles.blogCard}
                            onPress={() => router.push({ pathname: '/blog-details/[id]', params: { id: blog.id.toString() } })}
                        >
                            <Image source={{ uri: blog.image }} style={styles.blogImage} />
                            <View style={styles.blogContent}>
                                <Text style={styles.blogTitle} numberOfLines={2}>{blog.title}</Text>
                                <Text style={styles.blogMeta}>{blog.date} • By Admin</Text>
                                <Text style={styles.blogExcerp} numberOfLines={3}>
                                    Discover our latest travel guide and explore more amazing locations with Hotbook.
                                    Read the full blog for tips, tricks, and beautiful photos.
                                </Text>
                            </View>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            )}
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
        paddingHorizontal: 16,
        height: 60,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    backBtn: {
        width: 44,
        height: 44,
        justifyContent: 'center',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    scrollContent: {
        padding: 16,
    },
    blogCard: {
        flexDirection: 'row',
        backgroundColor: '#fff',
        borderRadius: 16,
        marginBottom: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 3,
        overflow: 'hidden',
    },
    blogImage: {
        width: 120,
        height: 120,
    },
    blogContent: {
        flex: 1,
        padding: 12,
    },
    blogTitle: {
        fontSize: 14,
        fontWeight: 'bold',
        marginBottom: 4,
        color: '#0F172A',
    },
    blogMeta: {
        fontSize: 11,
        color: '#64748B',
        marginBottom: 8,
    },
    blogExcerp: {
        fontSize: 11,
        color: '#475569',
        lineHeight: 16,
    },
});

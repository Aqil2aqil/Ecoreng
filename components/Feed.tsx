import React, { useEffect, useState } from 'react';
import { db, ref, onValue } from '../services/firebase';
import { Post } from '../types';
import PostCard from './PostCard';

const Feed: React.FC = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const postsRef = ref(db, 'posts');
    const unsubscribe = onValue(postsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const postsList: Post[] = Object.keys(data).map(key => ({
          id: key,
          ...data[key],
          likes: data[key].likes || 0,
          likedBy: data[key].likedBy || [],
          comments: data[key].comments ? Object.values(data[key].comments) : []
        })).sort((a, b) => b.timestamp - a.timestamp);
        setPosts(postsList);
      } else {
        setPosts([]);
      }
      setLoading(false);
    }, (error) => {
      console.error("Feed Load Error:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-emerald-600 font-bold uppercase tracking-widest text-[10px]">İcmal Yüklənir...</p>
      </div>
    );
  }

  if (posts.length === 0) {
    return (
      <div className="bg-white p-12 rounded-[3rem] border border-slate-100 text-center shadow-sm max-w-2xl mx-auto">
        <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-6">
          <i className="fas fa-leaf text-4xl text-emerald-200"></i>
        </div>
        <p className="text-slate-800 font-black text-xl mb-2 tracking-tight">Hələ heç bir aksiya yoxdur</p>
        <p className="text-slate-400 text-xs font-medium max-w-xs mx-auto">Təbiəti qorumaq üçün ilk addımı sən at və hər kəslə paylaş!</p>
      </div>
    );
  }

  return (
    <div className="feed-grid">
      {posts.map(post => (
        <PostCard key={post.id} post={post} />
      ))}
    </div>
  );
};

export default Feed;
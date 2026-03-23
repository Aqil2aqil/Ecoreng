import React, { useState, useEffect } from 'react';
import { Post } from '../types';
import { db, ref, update, increment, push, auth, get } from '../services/firebase';

interface PostCardProps {
  post: Post;
}

const PostCard: React.FC<PostCardProps> = ({ post }) => {
  const [commentText, setCommentText] = useState('');
  const [showComments, setShowComments] = useState(false);
  const [isLiked, setIsLiked] = useState(post.likedBy?.includes(auth.currentUser?.uid || ''));
  const [animatingHeart, setAnimatingHeart] = useState(false);
  const [userPoints, setUserPoints] = useState<number | null>(null);

  useEffect(() => {
    const fetchUserPoints = async () => {
      const userRef = ref(db, `users/${post.uid}/points`);
      const snapshot = await get(userRef);
      if (snapshot.exists()) {
        setUserPoints(snapshot.val());
      }
    };
    fetchUserPoints();
  }, [post.uid]);

  const handleLike = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const user = auth.currentUser;
    if (!user) return;

    setAnimatingHeart(true);
    setTimeout(() => setAnimatingHeart(false), 500);

    const postRef = ref(db, `posts/${post.id}`);
    const currentLikedBy = post.likedBy || [];
    
    if (isLiked) {
      const newLikedBy = currentLikedBy.filter(id => id !== user.uid);
      await update(postRef, {
        likes: Math.max(0, post.likes - 1),
        likedBy: newLikedBy
      });
      setIsLiked(false);
    } else {
      const newLikedBy = [...currentLikedBy, user.uid];
      await update(postRef, {
        likes: post.likes + 1,
        likedBy: newLikedBy
      });
      setIsLiked(true);
    }
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    const user = auth.currentUser;
    if (!commentText.trim() || !user) return;

    const commentsRef = ref(db, `posts/${post.id}/comments`);
    push(commentsRef, {
      username: user.displayName || 'EcoQəhrəman',
      text: commentText,
      timestamp: Date.now()
    });
    setCommentText('');
  };

  return (
    <div className="fade-in-up bg-white rounded-[3rem] overflow-hidden post-card-shadow border border-slate-50 flex flex-col h-full group transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_40px_80px_-20px_rgba(0,0,0,0.08)]">
      {/* Header - Glassy */}
      <div className="flex items-center gap-4 p-6 relative z-10">
        <div className="relative">
          <img 
            src={post.avatar} 
            className="w-12 h-12 rounded-2xl border-2 border-emerald-50 object-cover shadow-sm group-hover:rotate-6 transition-transform" 
            alt={post.username} 
          />
          <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-white flex items-center justify-center">
             <i className="fas fa-check text-[6px] text-white"></i>
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-slate-900 text-[13px] block truncate tracking-tight">{post.username}</span>
            {userPoints !== null && (
              <span className="bg-emerald-50 text-emerald-600 text-[9px] font-black px-2 py-0.5 rounded-full border border-emerald-100">
                {userPoints} XP
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5 opacity-60">
            <i className="fas fa-map-marker-alt text-emerald-500 text-[9px]"></i>
            <span className="text-[10px] text-slate-500 font-bold truncate max-w-[140px]">
              {post.location?.address}
            </span>
          </div>
        </div>
        <div className="text-[9px] font-black text-slate-300 uppercase bg-slate-50 px-3 py-1.5 rounded-full">
          {new Date(post.timestamp).toLocaleDateString('az-AZ', { day: 'numeric', month: 'short' })}
        </div>
      </div>

      {/* Image with Gradient Overlay */}
      <div className="relative aspect-square mx-4 rounded-[2.5rem] overflow-hidden bg-slate-50">
        <img 
          src={post.imageUrl} 
          className="w-full h-full object-cover transition-transform duration-[2s] group-hover:scale-110" 
          alt="Eco Action" 
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
        
        <button 
          onClick={handleLike}
          className={`absolute bottom-6 right-6 p-4 rounded-3xl shadow-2xl flex items-center gap-2.5 transition-all duration-300 active:scale-90 ${animatingHeart ? 'heart-animate' : ''} ${isLiked ? 'eco-gradient text-white' : 'bg-white/95 text-rose-500 backdrop-blur'}`}
        >
          <i className={`${isLiked ? 'fas' : 'far'} fa-heart text-xl`}></i>
          <span className="font-black text-sm">{post.likes}</span>
        </button>
      </div>

      {/* Content */}
      <div className="p-8 pt-6 flex-1 flex flex-col">
        <p className="text-[13px] text-slate-600 leading-[1.7] font-medium mb-6 line-clamp-2 italic">
          "{post.description}"
        </p>

        <div className="mt-auto flex items-center gap-3 pt-6 border-t border-slate-50">
          <button 
            onClick={() => setShowComments(!showComments)}
            className="flex-1 flex items-center justify-center gap-3 bg-slate-50 hover:bg-emerald-50 text-slate-500 hover:text-emerald-600 py-4 rounded-2xl transition-all text-[11px] font-black uppercase tracking-widest"
          >
            <i className="fa-regular fa-comment-dots text-lg"></i>
            {post.comments.length} Fikir
          </button>
          
          <button className="w-14 h-14 flex items-center justify-center bg-slate-50 text-slate-400 hover:bg-emerald-500 hover:text-white rounded-2xl transition-all active:scale-90">
            <i className="fas fa-share-nodes text-lg"></i>
          </button>
        </div>

        {/* Comments section */}
        {showComments && (
          <div className="mt-6 space-y-4 animate-in fade-in slide-in-from-top-4 duration-500">
             <div className="flex flex-col gap-3 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
              {post.comments.length === 0 && (
                <div className="text-center py-6 opacity-30">
                  <i className="far fa-comment-alt text-2xl mb-2"></i>
                  <p className="text-[10px] font-bold uppercase tracking-widest">İlk şərhi sən yaz</p>
                </div>
              )}
              {post.comments.map((comment, i) => (
                <div key={i} className="bg-slate-50/70 p-4 rounded-2xl flex flex-col gap-1 border border-white">
                  <span className="font-black text-[10px] text-emerald-600 uppercase tracking-tighter">@{comment.username}</span>
                  <span className="text-[12px] text-slate-700 font-medium leading-relaxed">{comment.text}</span>
                </div>
              ))}
            </div>
            <form onSubmit={handleAddComment} className="flex gap-2 mt-4">
              <input 
                type="text" 
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Fikrini paylaş..." 
                className="flex-1 bg-slate-50/80 border-none rounded-2xl px-5 py-4 text-xs font-semibold focus:ring-2 focus:ring-emerald-500 outline-none shadow-inner"
              />
              <button type="submit" className="eco-gradient text-white w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg active:scale-90 transition-transform">
                <i className="fas fa-paper-plane text-sm"></i>
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default PostCard;
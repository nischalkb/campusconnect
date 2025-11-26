import React, { useState, useRef, useMemo } from 'react';
import { Heart, MessageSquare, Share2, Send, Tag, MoreHorizontal, Trash2, Image as ImageIcon, X, Loader2, Sparkles, Scan, Search, Hash } from 'lucide-react';
import { Post, User } from '../types';
import { generateCommentSuggestion } from '../services/geminiService';

interface FeedProps {
  posts: Post[];
  currentUser: User;
  onAddPost: (content: string, tags: string[], imageFile?: File) => Promise<boolean>;
  onLikePost: (postId: string) => void;
  onDeletePost: (postId: string) => void;
  onAddComment: (postId: string, content: string) => void;
  onAnalyzeImage?: (imageUrl: string) => void;
}

export const Feed: React.FC<FeedProps> = ({ posts, currentUser, onAddPost, onLikePost, onDeletePost, onAddComment, onAnalyzeImage }) => {
  const [newPostContent, setNewPostContent] = useState('');
  const [newPostTags, setNewPostTags] = useState('');
  const [activeCommentPost, setActiveCommentPost] = useState<string | null>(null);
  const [commentText, setCommentText] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | undefined>(undefined);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [generatingCommentFor, setGeneratingCommentFor] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handlePostSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!newPostContent.trim() && !selectedFile) || isSubmitting) return;
    
    setIsSubmitting(true);
    const tags = newPostTags.split(',').map(t => t.trim()).filter(t => t.length > 0);
    
    const success = await onAddPost(newPostContent, tags, selectedFile);
    
    setIsSubmitting(false);

    if (success) {
      setNewPostContent('');
      setNewPostTags('');
      setSelectedFile(undefined);
      setPreviewUrl(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    }
  };

  const removeSelectedFile = () => {
    setSelectedFile(undefined);
    setPreviewUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleCommentSubmit = (postId: string) => {
    if (!commentText.trim()) return;
    onAddComment(postId, commentText);
    setCommentText('');
    setActiveCommentPost(null);
  };

  const handleGenerateAIComment = async (postId: string, postContent: string) => {
    setGeneratingCommentFor(postId);
    const suggestion = await generateCommentSuggestion(postContent);
    if (suggestion) {
      setCommentText(suggestion);
    }
    setGeneratingCommentFor(null);
  };

  const filteredPosts = useMemo(() => {
    const lowerQuery = searchQuery.toLowerCase();
    return posts.filter(post => 
      post.content.toLowerCase().includes(lowerQuery) ||
      post.tags.some(tag => tag.toLowerCase().includes(lowerQuery)) ||
      post.userName.toLowerCase().includes(lowerQuery)
    );
  }, [posts, searchQuery]);

  const trendingTags = useMemo(() => {
    const tagCounts: Record<string, number> = {};
    posts.forEach(post => {
      post.tags.forEach(tag => {
        const normalizedTag = tag.toLowerCase();
        tagCounts[normalizedTag] = (tagCounts[normalizedTag] || 0) + 1;
      });
    });
    return Object.entries(tagCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([tag]) => tag);
  }, [posts]);

  // Helper to format timestamps gracefully
  const formatDate = (timestamp: string) => {
    try {
      const date = new Date(timestamp);
      if (isNaN(date.getTime())) return timestamp; 
      
      const now = new Date();
      const diffMs = now.getTime() - date.getTime();
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMins / 60);
      
      if (diffMins < 1) return 'Just now';
      if (diffMins < 60) return `${diffMins}m ago`;
      if (diffHours < 24) return `${diffHours}h ago`;
      if (diffHours < 48) return 'Yesterday';
      
      return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    } catch (e) {
      return timestamp;
    }
  };

  return (
    <div className="max-w-6xl mx-auto flex gap-8 items-start">
      <div className="flex-1 max-w-3xl space-y-8 w-full">
        <div className="relative group animate-fade-in-up">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Search size={20} className="text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search posts, tags, or people..."
            className="w-full pl-11 pr-4 py-3.5 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl shadow-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all text-slate-700 dark:text-slate-200 placeholder:text-slate-400"
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery('')}
              className="absolute inset-y-0 right-3 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-700 transition-all duration-300 hover:shadow-md animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
          <div className="flex items-start space-x-4">
            <img src={currentUser.avatar} alt={currentUser.name} className="w-12 h-12 rounded-full object-cover border-2 border-slate-100 dark:border-slate-600 shadow-sm" />
            <form onSubmit={handlePostSubmit} className="flex-1">
              <div className="relative">
                <textarea
                  value={newPostContent}
                  onChange={(e) => setNewPostContent(e.target.value)}
                  placeholder={`What's on your mind, ${currentUser.name.split(' ')[0]}?`}
                  disabled={isSubmitting}
                  className="w-full bg-slate-50 dark:bg-slate-900 border-0 rounded-2xl p-4 focus:ring-2 focus:ring-indigo-500/50 resize-none min-h-[100px] text-slate-700 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500 transition-all text-base disabled:opacity-60"
                />
                {previewUrl && (
                  <div className="relative mt-2 mx-2 mb-2">
                    <img src={previewUrl} alt="Preview" className="h-40 rounded-xl object-cover border border-slate-200 dark:border-slate-700" />
                    <button 
                      type="button"
                      onClick={removeSelectedFile}
                      disabled={isSubmitting}
                      className="absolute -top-2 -right-2 bg-slate-800 text-white rounded-full p-1 shadow-md hover:bg-slate-700 transition-colors"
                    >
                      <X size={14} />
                    </button>
                  </div>
                )}
              </div>
              
              <div className="flex items-center justify-between mt-4">
                <div className="flex items-center space-x-2 flex-1 mr-4">
                  <input 
                    type="file" 
                    ref={fileInputRef}
                    onChange={handleFileSelect}
                    accept="image/*"
                    className="hidden"
                  />
                  <button 
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isSubmitting}
                    className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition-all active:scale-95 border border-transparent hover:border-indigo-100 dark:hover:border-indigo-800 disabled:opacity-50 disabled:cursor-not-allowed"
                    title="Add Image"
                  >
                    <ImageIcon size={20} />
                  </button>

                  <div className="flex items-center flex-1 bg-slate-50 dark:bg-slate-900 px-3 py-2 rounded-xl border border-transparent focus-within:border-indigo-200 dark:focus-within:border-indigo-800 transition-colors">
                    <Tag size={18} className="text-slate-400 mr-2 flex-shrink-0" />
                    <input 
                      type="text" 
                      value={newPostTags}
                      onChange={(e) => setNewPostTags(e.target.value)}
                      placeholder="Tags"
                      disabled={isSubmitting}
                      className="bg-transparent text-sm w-full focus:outline-none text-slate-600 dark:text-slate-300 placeholder:text-slate-400 disabled:opacity-60"
                    />
                  </div>
                </div>
                
                <button 
                  type="submit"
                  disabled={(!newPostContent.trim() && !selectedFile) || isSubmitting}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-xl font-semibold shadow-lg shadow-indigo-200 dark:shadow-indigo-900/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none active:scale-95 flex items-center min-w-[100px] justify-center"
                >
                  {isSubmitting ? (
                    <Loader2 size={18} className="animate-spin" />
                  ) : (
                    <>
                      <Send size={18} className="mr-2" />
                      Post
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>

        <div className="space-y-6">
          {filteredPosts.map((post, index) => {
            const isOwnPost = post.userId === currentUser.id;
            const isLiked = post.likes.includes(currentUser.id);
            const isAdmin = currentUser.role === 'admin';

            return (
              <div 
                key={post.id} 
                className="bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden transition-all duration-300 hover:shadow-lg animate-fade-in-up"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="p-6">
                  <div className="flex justify-between items-start mb-5">
                    <div className="flex items-center space-x-4">
                      <div className="relative group cursor-pointer">
                        <img src={post.userAvatar} alt={post.userName} className="w-12 h-12 rounded-full object-cover border-2 border-white dark:border-slate-600 shadow-sm transition-transform group-hover:scale-105" />
                        <div className="absolute inset-0 rounded-full ring-2 ring-indigo-500/0 group-hover:ring-indigo-500/50 transition-all"></div>
                      </div>
                      <div>
                        <h3 className="font-heading font-bold text-lg text-slate-900 dark:text-slate-100">{post.userName}</h3>
                        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{post.userMajor} • {formatDate(post.timestamp)}</p>
                      </div>
                    </div>
                    {(isOwnPost || isAdmin) && (
                      <button 
                        onClick={() => onDeletePost(post.id)}
                        className="text-red-400 hover:text-red-600 p-2 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-full transition-colors"
                        title="Delete Post"
                      >
                        <Trash2 size={20} />
                      </button>
                    )}
                  </div>

                  <p className="text-slate-700 dark:text-slate-200 mb-5 whitespace-pre-wrap leading-relaxed text-[15px]">{post.content}</p>

                  {post.image && (
                    <div className="mb-5 -mx-6 bg-slate-100 dark:bg-slate-900 relative group">
                      <img src={post.image} alt="Post content" className="w-full h-auto max-h-[500px] object-cover" />
                      
                      {onAnalyzeImage && (
                        <button
                          onClick={() => onAnalyzeImage(post.image!)}
                          className="absolute bottom-4 right-4 bg-white/90 dark:bg-slate-800/90 backdrop-blur text-indigo-600 dark:text-indigo-400 px-4 py-2 rounded-xl text-sm font-bold shadow-lg opacity-0 group-hover:opacity-100 transition-all transform translate-y-2 group-hover:translate-y-0 flex items-center hover:bg-white dark:hover:bg-slate-700"
                        >
                          <Scan size={16} className="mr-2" />
                          Analyze
                        </button>
                      )}
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2 mb-6">
                    {post.tags.map(tag => (
                      <button 
                        key={tag}
                        onClick={() => setSearchQuery(tag)} 
                        className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/30 px-3 py-1.5 rounded-lg hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition-colors cursor-pointer"
                      >
                        #{tag}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-slate-50 dark:border-slate-700/50 text-slate-500 dark:text-slate-400">
                    <div className="flex space-x-6">
                      <button 
                        onClick={() => onLikePost(post.id)}
                        disabled={isOwnPost} 
                        className={`flex items-center space-x-2 transition-colors group px-2 py-1 rounded-lg ${
                          isOwnPost 
                            ? 'opacity-50 cursor-not-allowed' 
                            : 'hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20'
                        }`}
                        title={isOwnPost ? "You cannot like your own post" : "Like this post"}
                      >
                        <Heart 
                          size={20} 
                          className={`transition-transform ${!isOwnPost && 'group-active:scale-125'} ${isLiked ? 'fill-red-500 text-red-500' : (!isOwnPost && 'group-hover:scale-110')}`} 
                        />
                        <span className="text-sm font-medium">{post.likes.length}</span>
                      </button>
                      <button 
                        onClick={() => setActiveCommentPost(activeCommentPost === post.id ? null : post.id)}
                        className="flex items-center space-x-2 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors px-2 py-1 rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-900/20"
                      >
                        <MessageSquare size={20} />
                        <span className="text-sm font-medium">{post.comments.length}</span>
                      </button>
                    </div>
                    <button className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors p-2 rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-900/20">
                      <Share2 size={20} />
                    </button>
                  </div>
                </div>

                {(activeCommentPost === post.id || post.comments.length > 0) && activeCommentPost === post.id && (
                  <div className="bg-slate-50 dark:bg-slate-900/50 p-6 border-t border-slate-100 dark:border-slate-700 animate-fade-in">
                    {post.comments.map((comment, idx) => (
                      <div 
                        key={comment.id} 
                        className="flex space-x-3 mb-4 last:mb-2 group animate-fade-in-up"
                        style={{ animationDelay: `${idx * 0.05}s` }}
                      >
                        <img src={comment.userAvatar} alt={comment.userName} className="w-8 h-8 rounded-full object-cover flex-shrink-0 border dark:border-slate-600" />
                        <div className="bg-white dark:bg-slate-800 p-3.5 rounded-2xl rounded-tl-none shadow-sm border border-slate-100 dark:border-slate-700 flex-1 group-hover:shadow-md transition-shadow">
                          <div className="flex justify-between items-center mb-1">
                            <span className="font-bold font-heading text-sm text-slate-800 dark:text-slate-200">{comment.userName}</span>
                            <span className="text-xs text-slate-400">{formatDate(comment.timestamp)}</span>
                          </div>
                          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{comment.content}</p>
                        </div>
                      </div>
                    ))}

                    <div className="flex items-center space-x-3 mt-5 animate-scale-in origin-bottom">
                      <img src={currentUser.avatar} alt="Me" className="w-9 h-9 rounded-full object-cover border-2 border-white dark:border-slate-600 shadow-sm" />
                      <div className="flex-1 relative">
                        <input 
                          type="text" 
                          value={commentText}
                          onChange={(e) => setCommentText(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleCommentSubmit(post.id)}
                          placeholder="Write a comment..."
                          className="w-full border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 rounded-2xl py-3 pl-12 pr-12 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:focus:ring-indigo-900 transition-all text-sm text-slate-800 dark:text-slate-200 placeholder:text-slate-400 shadow-sm"
                        />
                        
                        <button
                          onClick={() => handleGenerateAIComment(post.id, post.content)}
                          disabled={generatingCommentFor === post.id}
                          className="absolute left-2 top-1/2 transform -translate-y-1/2 text-indigo-500 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300 p-1.5 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 rounded-lg transition-colors group"
                          title="Auto-generate reply with AI"
                        >
                          {generatingCommentFor === post.id ? (
                            <Loader2 size={18} className="animate-spin" />
                          ) : (
                            <Sparkles size={18} className="group-hover:scale-110 transition-transform" />
                          )}
                        </button>

                        <button 
                          onClick={() => handleCommentSubmit(post.id)}
                          className="absolute right-2 top-1/2 transform -translate-y-1/2 text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 p-1.5 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 rounded-lg transition-colors"
                        >
                          <Send size={18} />
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
          {filteredPosts.length === 0 && (
            <div className="text-center py-20 bg-white dark:bg-slate-800 rounded-3xl border border-dashed border-slate-200 dark:border-slate-700">
              <div className="inline-flex bg-slate-50 dark:bg-slate-900 p-4 rounded-full mb-4">
                <Search className="text-slate-400" size={32} />
              </div>
              <p className="text-slate-500 dark:text-slate-400 font-medium text-lg">
                {searchQuery ? `No posts found for "${searchQuery}"` : "No posts yet. Be the first to share!"}
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="hidden xl:block w-72 sticky top-10 space-y-6">
        <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-700 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
          <h3 className="font-bold font-heading text-slate-900 dark:text-white mb-4 flex items-center">
            <Sparkles size={18} className="mr-2 text-indigo-500" />
            Trending Topics
          </h3>
          <div className="space-y-3">
            {trendingTags.length > 0 ? (
              trendingTags.map((tag, idx) => (
                <button
                  key={tag}
                  onClick={() => setSearchQuery(tag)}
                  className="flex items-center w-full group p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
                >
                  <div className="bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 p-2 rounded-lg mr-3 group-hover:bg-indigo-200 dark:group-hover:bg-indigo-900/50 transition-colors">
                    <Hash size={16} />
                  </div>
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors capitalize">
                    {tag}
                  </span>
                </button>
              ))
            ) : (
              <p className="text-sm text-slate-400">No trending topics yet.</p>
            )}
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-indigo-600 to-purple-600 rounded-3xl p-6 shadow-lg text-white animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
          <h4 className="font-bold font-heading text-lg mb-2">Try Image Analysis!</h4>
          <p className="text-indigo-100 text-sm mb-4">Upload photos of campus landmarks or notes to get instant AI insights.</p>
          <div className="bg-white/20 rounded-xl p-3 backdrop-blur-sm mb-2 flex items-center">
             <Scan size={20} className="mr-2" />
             <span className="text-xs font-semibold">Gemini 3 Pro Powered</span>
          </div>
        </div>
      </div>
    </div>
  );
};
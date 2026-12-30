import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Heart,
  MessageCircle,
  MoreHorizontal,
  Repeat2,
  Send,
  Smile,
  X,
} from 'lucide-react';
import type { InstagramComment, InstagramPost, InstagramProfile } from '../data/instagramPosts';

interface InstagramPostModalProps {
  posts: InstagramPost[];
  activeIndex: number;
  profile: InstagramProfile;
  onClose: () => void;
  onChangePost: (nextIndex: number) => void;
}

export function InstagramPostModal({
  posts,
  activeIndex,
  profile,
  onClose,
  onChangePost,
}: InstagramPostModalProps) {
  const post = posts[activeIndex];
  const [slideIndex, setSlideIndex] = useState(0);
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});
  const [repostedIds, setRepostedIds] = useState<Record<string, boolean>>({});
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});
  const [localComments, setLocalComments] = useState<Record<string, InstagramComment[]>>({});
  const [draftComment, setDraftComment] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [copiedNotice, setCopiedNotice] = useState(false);

  const commentInputRef = useRef<HTMLInputElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  // Reset slide index and transient UI whenever active post changes
  useEffect(() => {
    setSlideIndex(0);
    setMenuOpen(false);
    setDraftComment('');
  }, [activeIndex]);

  // Lock body scroll and restore focus to the originating tile on close
  useEffect(() => {
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    return () => {
      document.body.style.overflow = prevOverflow;
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      previousFocusRef.current?.focus?.();
    };
  }, []);

  const hasPrevPost = activeIndex > 0;
  const hasNextPost = activeIndex < posts.length - 1;
  const slides = post?.slides ?? [];
  const totalSlides = slides.length;
  const currentSlide = slides[Math.min(slideIndex, Math.max(0, totalSlides - 1))];

  const stepPrevSlideOrPost = useCallback(() => {
    if (slideIndex > 0) {
      setSlideIndex((idx) => idx - 1);
    } else if (hasPrevPost) {
      onChangePost(activeIndex - 1);
    }
  }, [activeIndex, hasPrevPost, onChangePost, slideIndex]);

  const stepNextSlideOrPost = useCallback(() => {
    if (slideIndex < totalSlides - 1) {
      setSlideIndex((idx) => idx + 1);
    } else if (hasNextPost) {
      onChangePost(activeIndex + 1);
    }
  }, [activeIndex, hasNextPost, onChangePost, slideIndex, totalSlides]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable;

      if (e.key === 'Escape') {
        e.preventDefault();
        if (menuOpen) {
          setMenuOpen(false);
        } else {
          onClose();
        }
        return;
      }

      if (typing) return;

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepPrevSlideOrPost();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepNextSlideOrPost();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [menuOpen, onClose, stepNextSlideOrPost, stepPrevSlideOrPost]);

  if (!post || !currentSlide) return null;

  const isLiked = Boolean(likedIds[post.id]);
  const isReposted = Boolean(repostedIds[post.id]);
  const isSaved = Boolean(savedIds[post.id]);
  const allComments = [...(post.comments ?? []), ...(localComments[post.id] ?? [])];
  const displayLikesCount = post.likesCount + (isLiked ? 1 : 0);

  const handleToggleLike = () => {
    setLikedIds((prev) => ({ ...prev, [post.id]: !prev[post.id] }));
  };

  const handleToggleRepost = () => {
    setRepostedIds((prev) => ({ ...prev, [post.id]: !prev[post.id] }));
  };

  const handleToggleSave = () => {
    setSavedIds((prev) => ({ ...prev, [post.id]: !prev[post.id] }));
  };

  const handleCopyLink = () => {
    const shareText = `${window.location.origin}/instagram-posts#${post.id}`;
    navigator.clipboard?.writeText(shareText).catch(() => {});
    setCopiedNotice(true);
    setMenuOpen(false);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => setCopiedNotice(false), 1800);
  };

  const handleSubmitComment = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draftComment.trim();
    if (!trimmed) return;

    const newComment: InstagramComment = {
      id: `local-${Date.now()}`,
      handle: 'you',
      text: trimmed,
      timeLabel: 'now',
    };

    setLocalComments((prev) => ({
      ...prev,
      [post.id]: [...(prev[post.id] ?? []), newComment],
    }));
    setDraftComment('');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${profile.handle} post: ${post.shortLabel}`}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-8"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.58)' }}
      onClick={onClose}
    >
      {/* Top-right viewport close button */}
      <button
        ref={closeButtonRef}
        type="button"
        onClick={onClose}
        aria-label="Close post viewer"
        className="fixed right-4 top-4 z-50 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-white/95 transition-colors hover:bg-white/15 hover:text-white focus-visible:outline-2 focus-visible:outline-white"
      >
        <X className="h-6 w-6" aria-hidden="true" />
      </button>

      {/* Outer Previous Post arrow */}
      {hasPrevPost && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onChangePost(activeIndex - 1);
          }}
          aria-label="Previous post"
          className="fixed left-3 top-1/2 z-50 hidden h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white text-[#111111] shadow-lg transition-transform hover:scale-105 motion-reduce:transition-none sm:left-5 sm:flex"
        >
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>
      )}

      {/* Outer Next Post arrow */}
      {hasNextPost && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onChangePost(activeIndex + 1);
          }}
          aria-label="Next post"
          className="fixed right-3 top-1/2 z-50 hidden h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white text-[#111111] shadow-lg transition-transform hover:scale-105 motion-reduce:transition-none sm:right-5 sm:flex"
        >
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </button>
      )}

      {/* Crisp light split modal: edge-to-edge 3:4 media pane | light details column */}
      <div
        className="relative flex max-h-[90vh] w-full max-w-[96vw] flex-col overflow-y-auto rounded-[4px] border border-[#dbdbdc] bg-[#ffffff] text-[#111111] shadow-2xl md:h-[min(90vh,780px)] md:w-auto md:max-w-[calc(100vw-6rem)] md:flex-row md:overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Left pane: edge-to-edge 3:4 media viewer (zero padding or letterboxing) */}
        <div className="relative aspect-[3/4] w-full shrink-0 overflow-hidden bg-[#f4f4f2] md:h-full md:w-auto">
          <img
            key={`${post.id}-${slideIndex}`}
            src={currentSlide.src}
            alt={currentSlide.alt}
            referrerPolicy="no-referrer"
            className="block h-full w-full object-cover transition-opacity duration-200 motion-reduce:transition-none"
          />

          {/* Carousel Prev slide button */}
          {totalSlides > 1 && slideIndex > 0 && (
            <button
              type="button"
              onClick={() => setSlideIndex((idx) => Math.max(0, idx - 1))}
              aria-label="Previous slide"
              className="absolute left-3 top-1/2 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/90 text-[#111111] shadow-md transition-opacity hover:bg-white motion-reduce:transition-none"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
          )}

          {/* Carousel Next slide button */}
          {totalSlides > 1 && slideIndex < totalSlides - 1 && (
            <button
              type="button"
              onClick={() => setSlideIndex((idx) => Math.min(totalSlides - 1, idx + 1))}
              aria-label="Next slide"
              className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/90 text-[#111111] shadow-md transition-opacity hover:bg-white motion-reduce:transition-none"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          )}

          {/* Carousel pagination dots */}
          {totalSlides > 1 && (
            <div
              className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1.5"
              role="tablist"
              aria-label="Carousel slides"
            >
              {slides.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  role="tab"
                  aria-selected={idx === slideIndex}
                  aria-label={`Slide ${idx + 1} of ${totalSlides}`}
                  onClick={() => setSlideIndex(idx)}
                  className={`h-1.5 w-1.5 cursor-pointer rounded-full shadow-sm transition-colors motion-reduce:transition-none ${
                    idx === slideIndex ? 'bg-white' : 'bg-white/50 hover:bg-white/80'
                  }`}
                />
              ))}
            </div>
          )}
        </div>

        {/* Right pane: light author header, scrollable captions/comments, action bar, comment input */}
        <aside className="flex w-full shrink-0 flex-col border-t border-[#efefef] bg-[#ffffff] md:h-full md:w-[380px] md:border-l md:border-t-0 lg:w-[440px]">
          {/* Author header */}
          <div className="relative flex items-center justify-between border-b border-[#efefef] px-4 py-3.5">
            <div className="flex items-center gap-3">
              <img
                src={profile.avatar}
                alt={profile.avatarAlt}
                referrerPolicy="no-referrer"
                className="h-8 w-8 rounded-full border border-[#dbdbdc] object-cover"
              />
              <div className="leading-tight">
                <p className="text-[13.5px] font-semibold text-[#111111]">
                  {profile.handle}
                </p>
                {post.aiContent && (
                  <p className="mt-0.5 text-[11.5px] text-[#737373]">AI content</p>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-label="More options"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#111111] transition-colors hover:bg-[#f5f5f5]"
            >
              <MoreHorizontal className="h-5 w-5" aria-hidden="true" />
            </button>

            {menuOpen && (
              <div className="absolute right-4 top-12 z-20 min-w-[152px] overflow-hidden rounded-lg border border-[#dbdbdc] bg-[#ffffff] py-1 text-sm shadow-lg">
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="block w-full cursor-pointer px-4 py-2 text-left text-[#111111] hover:bg-[#f5f5f5]"
                >
                  Copy post link
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onClose();
                  }}
                  className="block w-full cursor-pointer px-4 py-2 text-left text-[#737373] hover:bg-[#f5f5f5]"
                >
                  Close viewer
                </button>
              </div>
            )}
          </div>

          {/* Scrollable caption & comments column */}
          <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4 text-[13.5px]">
            {/* Author caption */}
            <div className="flex items-start gap-3">
              <img
                src={profile.avatar}
                alt={profile.avatarAlt}
                referrerPolicy="no-referrer"
                className="mt-0.5 h-8 w-8 shrink-0 rounded-full border border-[#dbdbdc] object-cover"
              />
              <div className="min-w-0 leading-[1.45]">
                <p className="text-[#111111]">
                  <span className="mr-1.5 font-semibold">{profile.handle}</span>
                  <span>{post.caption}</span>
                </p>
                <p className="mt-2 text-xs text-[#737373]">{post.dateLabel}</p>
              </div>
            </div>

            {/* Comments list */}
            {allComments.map((comment) => (
              <div key={comment.id} className="flex items-start gap-3">
                <div className="mt-0.5 h-8 w-8 shrink-0 overflow-hidden rounded-full border border-[#dbdbdc] bg-[#f5f5f5]">
                  {comment.avatar ? (
                    <img
                      src={comment.avatar}
                      alt={comment.handle}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-[11px] font-semibold uppercase text-[#737373]">
                      {comment.handle.slice(0, 1)}
                    </div>
                  )}
                </div>
                <div className="min-w-0 leading-[1.45]">
                  <p className="text-[#111111]">
                    <span className="mr-1.5 font-semibold">{comment.handle}</span>
                    <span>{comment.text}</span>
                  </p>
                  <p className="mt-1 text-xs text-[#737373]">{comment.timeLabel}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Footer stack: action icons, likes summary, date, comment input */}
          <div className="border-t border-[#efefef]">
            <div className="flex items-center justify-between px-3 pb-1.5 pt-2.5">
              <div className="flex items-center gap-0.5">
                <button
                  type="button"
                  onClick={handleToggleLike}
                  aria-label={isLiked ? 'Unlike post' : 'Like post'}
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[#111111] transition-colors hover:bg-[#f5f5f5]"
                >
                  <Heart
                    className={`h-[22px] w-[22px] ${
                      isLiked ? 'fill-[#ff3040] text-[#ff3040]' : 'text-[#111111]'
                    }`}
                    aria-hidden="true"
                  />
                </button>

                <button
                  type="button"
                  onClick={() => commentInputRef.current?.focus()}
                  aria-label="Focus comment input"
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[#111111] transition-colors hover:bg-[#f5f5f5]"
                >
                  <MessageCircle className="h-[22px] w-[22px]" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={handleToggleRepost}
                  aria-label={isReposted ? 'Undo repost' : 'Repost'}
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-[#f5f5f5]"
                >
                  <Repeat2
                    className={`h-[22px] w-[22px] ${
                      isReposted ? 'text-[#0095f6]' : 'text-[#111111]'
                    }`}
                    aria-hidden="true"
                  />
                </button>

                <button
                  type="button"
                  onClick={handleCopyLink}
                  aria-label="Copy post link"
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[#111111] transition-colors hover:bg-[#f5f5f5]"
                >
                  <Send className="h-[20px] w-[20px]" aria-hidden="true" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleToggleSave}
                aria-label={isSaved ? 'Remove bookmark' : 'Bookmark post'}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[#111111] transition-colors hover:bg-[#f5f5f5]"
              >
                <Bookmark
                  className={`h-[22px] w-[22px] ${
                    isSaved ? 'fill-[#111111] text-[#111111]' : 'text-[#111111]'
                  }`}
                  aria-hidden="true"
                />
              </button>
            </div>

            <div className="px-4 pb-3">
              <div className="flex items-center gap-2">
                <div className="flex -space-x-1.5" aria-hidden="true">
                  {profile.messageAvatars.slice(0, 3).map((src, i) => (
                    <img
                      key={i}
                      src={src}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="h-4 w-4 rounded-full border border-white object-cover"
                    />
                  ))}
                </div>
                <p className="text-[13px] text-[#111111]">
                  Liked by <span className="font-semibold">featured</span>{' '}
                  <span className="font-semibold">
                    {isLiked ? `and ${displayLikesCount} others` : post.likesLabel}
                  </span>
                </p>
              </div>
              <div className="mt-1 flex items-center justify-between">
                <p className="text-[11px] text-[#737373]">{post.dateLabel}</p>
                {copiedNotice && (
                  <p className="text-[11px] font-medium text-[#0095f6]">Link copied</p>
                )}
              </div>
            </div>

            <form
              onSubmit={handleSubmitComment}
              className="flex items-center gap-2.5 border-t border-[#efefef] px-4 py-3"
            >
              <Smile className="h-5 w-5 shrink-0 text-[#111111]" aria-hidden="true" />
              <input
                ref={commentInputRef}
                type="text"
                value={draftComment}
                onChange={(e) => setDraftComment(e.target.value)}
                placeholder="Add a comment..."
                aria-label="Add a comment"
                className="min-w-0 flex-1 bg-transparent text-[13.5px] text-[#111111] placeholder-[#737373] outline-none"
              />
              <button
                type="submit"
                disabled={!draftComment.trim()}
                className="cursor-pointer text-[13.5px] font-semibold text-[#4a5df9] transition-opacity hover:text-[#3546d6] disabled:cursor-default disabled:opacity-45"
              >
                Post
              </button>
            </form>
          </div>
        </aside>
      </div>
    </div>
  );
}

/**
 * Universal media embed: handles local .mp4, Vimeo, Streamable, YouTube, or image URLs.
 */
export default function MediaEmbed({ url, className = '', autoPlay = false, loop = false, muted = true, controls = true, poster }) {
  if (!url) return null;

  const isVimeo = url.includes('vimeo.com');
  const isYouTube = url.includes('youtube.com') || url.includes('youtu.be');
  const isStreamable = url.includes('streamable.com');
  const isVideo = url.match(/\.(mp4|webm|ogg|mov)(\?|$)/i) || isVimeo || isYouTube || isStreamable;
  const isImage = url.match(/\.(jpg|jpeg|png|gif|webp|avif)(\?|$)/i) || (!isVideo && !url.includes('streamable'));

  if (isVimeo) {
    const id = url.split('/').filter(Boolean).pop();
    return (
      <iframe
        src={`https://player.vimeo.com/video/${id}?autoplay=${autoPlay ? 1 : 0}&loop=${loop ? 1 : 0}&muted=${muted ? 1 : 0}&background=${autoPlay ? 1 : 0}`}
        className={className}
        allow="autoplay; fullscreen; picture-in-picture"
        allowFullScreen
        frameBorder="0"
        title="Vimeo video"
      />
    );
  }

  if (isYouTube) {
    const id = url.includes('youtu.be') ? url.split('/').pop() : new URLSearchParams(new URL(url).search).get('v');
    return (
      <iframe
        src={`https://www.youtube.com/embed/${id}?autoplay=${autoPlay ? 1 : 0}&loop=${loop ? 1 : 0}&mute=${muted ? 1 : 0}`}
        className={className}
        allow="autoplay; fullscreen"
        allowFullScreen
        frameBorder="0"
        title="YouTube video"
      />
    );
  }

  if (isStreamable) {
    const id = url.split('/').filter(Boolean).pop();
    return (
      <iframe
        src={`https://streamable.com/e/${id}?autoplay=${autoPlay ? 1 : 0}&loop=${loop ? 1 : 0}&muted=${muted ? 1 : 0}`}
        className={className}
        allowFullScreen
        frameBorder="0"
        title="Streamable video"
      />
    );
  }

  if (isVideo || url.match(/\.(mp4|webm|ogg|mov)(\?|$)/i)) {
    return (
      <video
        src={url}
        className={className}
        autoPlay={autoPlay}
        loop={loop}
        muted={muted}
        controls={controls}
        playsInline
        poster={poster}
      />
    );
  }

  return <img src={url} alt="" className={className} />;
}
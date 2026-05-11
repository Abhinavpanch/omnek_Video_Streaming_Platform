import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function HomePage() {
  const navigate = useNavigate();
  const [videos, setVideos] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState("");

  useEffect(() => {
    const fetchVideos = async () => {
      try {
        const res = await fetch("http://localhost:9999/", {
          credentials: "include",
        });
        const data = await res.json();

        if (res.ok) {
          setVideos(data.data.videos);
          setUser(data.data.user);
        } else {
          console.error("Failed to fetch videos:", data.message);
        }
      } catch (err) {
        console.error("Error fetching videos:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchVideos();
  }, []);

  const handleLogout = async () => {
    try {
      const res = await fetch("http://localhost:9999/u/logout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
      });

      if (res.ok) {
        navigate("/u/login");
      } else {
        console.error("Logout failed", res.status);
      }
    } catch (error) {
      console.error("Error during logout:", error);
    }
  };

  if (loading) return <p className="loading-state">Loading videos...</p>;

  const filteredVideos = videos.filter((video) =>
    video.title.toLowerCase().includes(searchText.toLowerCase()) ||
    video.category.toLowerCase().includes(searchText.toLowerCase()) ||
    video.uploader?.fullName?.toLowerCase().includes(searchText.toLowerCase())
  );

  return (
    <div className="page-shell">
      <header className="yt-header">
        <div className="header-left">
          <button className="menu-button" type="button" aria-label="Menu">☰</button>
          <div className="logo-block" onClick={() => navigate("/")}> 
            <div className="logo-icon">OM</div>
            <span className="logo-text">OMNEK</span>
          </div>
        </div>

        <div className="header-search">
          <input
            type="text"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Search videos"
          />
          <button type="button" onClick={() => {}} className="search-button">Search</button>
        </div>

        <div className="header-actions">
          {user ? (
            <>
              <span className="welcome-text">Welcome, {user.fullName}</span>
              <button className="action-button logout" onClick={handleLogout}>Logout</button>
              <button className="action-button" onClick={() => navigate("/u/profile")}>Profile</button>
              <button className="action-button" onClick={() => navigate("/video/upload")}>Upload</button>
              <button className="action-button" onClick={() => navigate("/u/videos")}>My Videos</button>
            </>
          ) : (
            <button className="action-button" onClick={() => navigate("/u/login")}>Login</button>
          )}
        </div>
      </header>

      <section className="hero-banner">
        <div>
          <h1>Recommended videos</h1>
          <p>Explore trends, creator uploads, and the latest from your community.</p>
        </div>
      </section>

      <div className="category-strip">
        {Array.from(new Set(videos.map((video) => video.category || "All"))).slice(0, 6).map((category) => (
          <button key={category} type="button" className="category-pill">
            {category}
          </button>
        ))}
      </div>

      <main className="video-grid">
        {filteredVideos.length > 0 ? (
          filteredVideos.map((video) => (
            <article
              key={video._id}
              className="video-card"
              onClick={() => navigate(`/video/${video._id}`)}
            >
              <div className="thumbnail-wrap">
                <img
                  src={video.thumbnailURL || "https://via.placeholder.com/400x225?text=No+Thumbnail"}
                  alt={video.title}
                  className="thumbnail"
                />
                <span className="video-duration">{video.duration || "00:00"}</span>
              </div>

              <div className="video-card-body">
                <div className="channel-avatar">{(video.uploader?.fullName || "U").charAt(0)}</div>
                <div className="video-meta">
                  <h2>{video.title}</h2>
                  <p>{video.uploader?.fullName || "Unknown creator"}</p>
                  <p>{video.views || 0} views • {video.category || "General"}</p>
                </div>
              </div>
            </article>
          ))
        ) : (
          <p className="empty-state">No videos match your search.</p>
        )}
      </main>
    </div>
  );
}

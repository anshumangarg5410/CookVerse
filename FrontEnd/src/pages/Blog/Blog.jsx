import { useState, useMemo } from "react";
import Navbar from "../../components/layout/Navbar";
import BlogHero from "./components/BlogHero";
import FeaturedPost from "./components/FeaturedPost";
import BlogGrid from "./components/BlogGrid";
import NewsletterBox from "./components/NewsletterBox";
import Footer from "../../components/layout/Footer";
import { BLOG_POSTS } from "../../constants/blogData";
import heroBg from "../../assets/bg3.jpg";

export default function Blog() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All Articles");

  const filteredPosts = useMemo(() => {
    return BLOG_POSTS.filter((post) => {
      const matchesCategory =
        activeCategory === "All Articles" || post.category === activeCategory;
      const matchesSearch =
        post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.excerpt.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [searchQuery, activeCategory]);

  return (
    <div className="min-h-screen w-full bg-[#0b0a09] text-white font-sans overflow-x-clip">
      <div className="relative">
        <div
          className="absolute inset-0 bg-repeat bg-center opacity-[0.12] pointer-events-none"
          style={{
            backgroundImage: `url(${heroBg})`,
          }}
        />

        <div className="relative z-10">
          <Navbar />

          <BlogHero
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            activeCategory={activeCategory}
            setActiveCategory={setActiveCategory}
          />

          <FeaturedPost />

          <BlogGrid posts={filteredPosts} />

          <NewsletterBox />
        </div>
      </div>

      <Footer />
    </div>
  );
}

import { topicPath } from "../../shared/seo.js";
import PageMeta from "@/components/reader/PageMeta";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import CategoryCard from "@/components/blog/CategoryCard";
import ContentState from "@/components/chronicle/ContentState";
import { topics, useCategories } from "@/lib/chronicle";
export default function Categories() {
  const categories = useCategories();
  const items = categories.data?.length ? categories.data : topics;
  return (
    <>
      <Navbar />
      <PageMeta
        pathname="/categories"
        items={items.map((item) => ({ name: item.name, url: topicPath(item) }))}
      />
      <main className="shell categories-page" id="main-content">
        <header className="page-intro">
          <div className="eyebrow">
            <span className="status-dot" /> THE TOOLBOX / CONNECT THE DOTS
          </div>
          <h1>
            Follow your curiosity<span className="lime">.</span>
          </h1>
          <p>
            From the first shell command to cloud-native infrastructure. Pick a
            topic and see where it takes you.
          </p>
        </header>
        {categories.isPending ? (
          <ContentState loading />
        ) : (
          <div className="topic-grid">
            {items.map((item, index) => (
              <CategoryCard
                key={item.name}
                title={item.name}
                slug={item.slug}
                description={item.description}
                iconString={item.icon}
                count={item.count}
                index={index}
              />
            ))}
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}

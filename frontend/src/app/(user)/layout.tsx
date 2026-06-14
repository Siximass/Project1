import Footer from "@/app/component/footer";
import Header from "@/app/component/header";
import SideBar from "@/app/component/sidebar";

export default function UserLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="wrapper">
      <Header />
      <SideBar />
      <main className="main">
        {children}
      </main>
      <Footer />
    </div>
  );
}

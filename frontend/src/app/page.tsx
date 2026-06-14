import Header from "@/app/component/header";
import SideBar from "@/app/component/sidebar";
import Footer from "@/app/component/footer";
export default function Homepage() {
  return (
    <>
       <Header />,<SideBar />
      <div className='color-red-500'>
        test
        <p className="italic md:not-italic">
          testestestestest
        </p>
      </div>
      <Footer />
    </>
    
  )
}

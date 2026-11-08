import MetaData from "@/components/meta/MetaData"
import UserDashboardPage from "@/components/pagescomponents/UserDashboardPage"
const page = () => {

    return (
        <>
            <MetaData
                title={process.env.NEXT_PUBLIC_META_TITLE}
                description={process.env.NEXT_PUBLIC_META_DESCRIPTION}
                keywords={process.env.NEXT_PUBLIC_META_KEYWORD}
                pageName="/user/"
                robots="noindex, nofollow"
            />
            <UserDashboardPage />
        </>
    )
}

let serverSidePropsFunction = null;
if (process.env.NEXT_PUBLIC_SEO === "true") {
    serverSidePropsFunction = async (context) => {
        return {
            props: {},
        };
    };
}
export const getServerSideProps = serverSidePropsFunction;

export default page;
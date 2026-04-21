import { Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import { publicRoutes, fallbackRoute } from "./config";
import MainLayout from "~/layouts/MainLayout";
import DualRingLoader from "~/components/Shared/DualRingLoader";

const renderRoute = (route, key) => {
    const Page = route.component;

    let Layout = MainLayout;
    if (route.layout === null) {
        Layout = ({ children }) => <>{children}</>;
    } else if (route.layout) {
        Layout = route.layout;
    }

    return (
        <Route
            key={key}
            path={route.path}
            element={
                <Layout>
                    <Suspense fallback={<DualRingLoader fullScreen />}>
                        <Page />
                    </Suspense>
                </Layout>
            }
        />
    );
};

const AppRoutes = () => {
    return (
        <Routes>
            {publicRoutes.map((route, i) => renderRoute(route, `route-${i}`))}

            {renderRoute(fallbackRoute, "fallback")}
        </Routes>
    );
};

export default AppRoutes;

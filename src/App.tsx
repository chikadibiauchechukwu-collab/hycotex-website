import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { EnquiryCartProvider } from '@/context/EnquiryCartContext';
import { AdminAuthProvider } from '@/context/AdminAuthContext';
import { CookieConsentProvider } from '@/context/CookieConsentContext';
import { Layout } from '@/components/layout/Layout';
import Home from '@/pages/Home';
import About from '@/pages/About';
import Products from '@/pages/Products';
import ProductDetail from '@/pages/ProductDetail';
import Services from '@/pages/Services';
import Projects from '@/pages/Projects';
import Quotation from '@/pages/Quotation';
import Enquiry from '@/pages/Enquiry';
import OrderTracking from '@/pages/OrderTracking';
import Contact from '@/pages/Contact';
import Privacy from '@/pages/Privacy';
import Terms from '@/pages/Terms';
import NotFound from '@/pages/NotFound';

const EquipmentAdvisor = lazy(() => import('@/pages/EquipmentAdvisor'));
const ProductResearchDashboard = lazy(() => import('@/pages/ProductResearchDashboard'));
const AdminLogin = lazy(() => import('@/pages/admin/AdminLogin'));
const AdminOverview = lazy(() => import('@/pages/admin/AdminOverview'));
const AdminProducts = lazy(() => import('@/pages/admin/AdminProducts'));
const AdminInventory = lazy(() => import('@/pages/admin/AdminInventory'));
const AdminEnquiries = lazy(() => import('@/pages/admin/AdminEnquiries'));
const AdminQuotations = lazy(() => import('@/pages/admin/AdminQuotations'));
const AdminOrders = lazy(() => import('@/pages/admin/AdminOrders'));
const AdminCustomers = lazy(() => import('@/pages/admin/AdminCustomers'));
const AdminSuppliers = lazy(() => import('@/pages/admin/AdminSuppliers'));
const AdminServices = lazy(() => import('@/pages/admin/AdminServices'));
const AdminReports = lazy(() => import('@/pages/admin/AdminReports'));
const AdminSettings = lazy(() => import('@/pages/admin/AdminSettings'));

export default function App() {
  return (
    <CookieConsentProvider>
      <AdminAuthProvider>
        <EnquiryCartProvider>
          <Routes>
            <Route
              path="/admin/login"
              element={
                <Suspense fallback={null}>
                  <AdminLogin />
                </Suspense>
              }
            />
            <Route path="/admin" element={<Suspense fallback={null}><AdminOverview /></Suspense>} />
            <Route path="/admin/products" element={<Suspense fallback={null}><AdminProducts /></Suspense>} />
            <Route path="/admin/inventory" element={<Suspense fallback={null}><AdminInventory /></Suspense>} />
            <Route path="/admin/enquiries" element={<Suspense fallback={null}><AdminEnquiries /></Suspense>} />
            <Route path="/admin/quotations" element={<Suspense fallback={null}><AdminQuotations /></Suspense>} />
            <Route path="/admin/orders" element={<Suspense fallback={null}><AdminOrders /></Suspense>} />
            <Route path="/admin/customers" element={<Suspense fallback={null}><AdminCustomers /></Suspense>} />
            <Route path="/admin/suppliers" element={<Suspense fallback={null}><AdminSuppliers /></Suspense>} />
            <Route path="/admin/services" element={<Suspense fallback={null}><AdminServices /></Suspense>} />
            <Route path="/admin/reports" element={<Suspense fallback={null}><AdminReports /></Suspense>} />
            <Route path="/admin/settings" element={<Suspense fallback={null}><AdminSettings /></Suspense>} />

            <Route element={<Layout />}>
              <Route index element={<Home />} />
              <Route path="about" element={<About />} />
              <Route path="products" element={<Products />} />
              <Route path="shop" element={<Products />} />
              <Route path="machinery" element={<Navigate to="/products" replace />} />
              <Route path="order" element={<Navigate to="/quotation" replace />} />
              <Route path="products/:slug" element={<ProductDetail />} />
              <Route path="services" element={<Services />} />
              <Route path="projects" element={<Projects />} />
              <Route path="quotation" element={<Quotation />} />
              <Route path="enquiry" element={<Enquiry />} />
              <Route path="track-order" element={<OrderTracking />} />
              <Route
                path="advisor"
                element={
                  <Suspense fallback={null}>
                    <EquipmentAdvisor />
                  </Suspense>
                }
              />
              <Route
                path="research"
                element={
                  <Suspense fallback={null}>
                    <ProductResearchDashboard />
                  </Suspense>
                }
              />
              <Route path="contact" element={<Contact />} />
              <Route path="privacy" element={<Privacy />} />
              <Route path="terms" element={<Terms />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </EnquiryCartProvider>
      </AdminAuthProvider>
    </CookieConsentProvider>
  );
}

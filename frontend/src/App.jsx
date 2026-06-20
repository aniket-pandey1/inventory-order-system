import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout/Layout';
import Dashboard from './components/Dashboard/Dashboard';
import ProductList from './components/Products/ProductList';
import CustomerList from './components/Customers/CustomerList';
import OrderList from './components/Orders/OrderList';
import ToastContainer from './components/Toast';
import { useToast } from './hooks/useToast';

function App() {
  const { toasts, addToast, removeToast } = useToast();

  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/products" element={<ProductList addToast={addToast} />} />
          <Route path="/customers" element={<CustomerList addToast={addToast} />} />
          <Route path="/orders" element={<OrderList addToast={addToast} />} />
        </Routes>
      </Layout>
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </BrowserRouter>
  );
}

export default App;

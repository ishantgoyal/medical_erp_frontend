import React, { useState, useEffect } from 'react';
import './App.css';
import { BrowserRouter, Route, Routes, Navigate } from 'react-router-dom';
import { ConfigProvider, Spin } from 'antd';
import { LoadingOutlined } from '@ant-design/icons';
import Login from './auth/loginn';
import Register from './auth/shopRegistration';
import MainLayout from './layout/layout';
import OwnerDashboard from './pages/dashboard';
import AddSupplier from './pages/suppliers';
import AddSupplierPaymentScreen from './pages/supplierPayment';
import SupplierLedgerScreen from './pages/ledgerViewDetails';
import AddPurchaseScreen from './pages/purchase/addPurchase';
import AddSalesScreen from './pages/sales/addSales';
import PurchaseList from './pages/purchase/list';
import EditPurchaseScreen from './pages/purchase/update';
import SaleList from './pages/sales/list';
import EditSales from './pages/sales/update';
import AddProduct from './pages/product/addNewProduct';
import ProductList from './pages/product/listNewProduct';
import SupplierList from './pages/supplier/list';
import UpdateSupplier from './pages/supplier/update';
import UpdateProduct from './pages/product/updateNewProduct';
import StockStatus from './pages/stockView';
import SaleReturnList from './pages/saleReturn/view';
import SalesReturn from './pages/saleReturn/add';

function App() {

    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [loader, setLoader] = useState(true);

    const CHECK_USER_LOGIN = () => {
        try {
            const token = localStorage.getItem('login_token');
            if (token) {
                setIsLoggedIn(true);
            } else {
                setIsLoggedIn(false);
                localStorage.clear();
            }
        } catch (error) {
            console.error(error);
            setIsLoggedIn(false);
        } finally {
            setLoader(false);
        }
    }

    useEffect(() => {
        CHECK_USER_LOGIN();
    }, []);

    const antIcon = <LoadingOutlined style={{ fontSize: 40, color: "#DFA414" }} spin />;

    return (
        <>
            {loader ? (
                <div style={{ height: "100vh", display: "flex", justifyContent: "center", alignItems: "center" }}>
                    <Spin indicator={antIcon} />
                </div>
            ) : (
                <ConfigProvider
                    theme={{
                        token: { colorPrimary: "#DFA414" }
                    }}
                >
                    <BrowserRouter>
                        <Routes>

                            {isLoggedIn ? (
                                <Route path="/" element={<MainLayout />}>
                                    <Route index element={<OwnerDashboard />} />
                                    <Route path="dashboard" element={<OwnerDashboard />} />

                                    {/* suppliers */}
                                    <Route path="add-new-supplier" element={<AddSupplier />} />
                                    <Route path="update-supplier/:id" element={<UpdateSupplier />} />
                                    <Route path="supplier-list" element={<SupplierList />} />

                                    {/* products */}
                                    <Route path="add-new-product" element={<AddProduct />} />
                                    <Route path="update-product/:id" element={<UpdateProduct />} />
                                    <Route path="product-list" element={<ProductList />} />

                                    {/* purchases */}
                                    <Route path="purchase-add" element={<AddPurchaseScreen />} />
                                    <Route path="purchase-update/:id" element={<EditPurchaseScreen />} />
                                    <Route path="purchase-list" element={<PurchaseList />} />


                                    {/* sales */}
                                    <Route path="addsales" element={<AddSalesScreen />} />
                                    <Route path="sales-update/:id" element={<EditSales />} />
                                    <Route path="sales-list" element={<SaleList />} />

                                    {/* stocks */}

                                    <Route path="stock-view" element={<StockStatus />} />

                                    {/* SalesReturn */}

                                    <Route path="sales-return-add" element={<SalesReturn />} />
                                    <Route path="sales-return-list-view" element={<SaleReturnList />} />

                                    {/* Supplier Payments */}

                                    <Route path="addsupplierpayment" element={<AddSupplierPaymentScreen />} />
                                    <Route path="supplierledger" element={<SupplierLedgerScreen />} />

                                    {/* Unknown routes go to dashboard */}
                                    <Route path="*" element={<Navigate to="/dashboard" replace />} />
                                </Route>
                            ) : (
                                /* --- PUBLIC ROUTES (Login & Register) --- */
                                <>
                                    <Route path="/login" element={<Login />} />
                                    <Route path="/register" element={<Register />} />

                                    {/* Default redirect to Login */}
                                    <Route path="*" element={<Navigate to="/login" replace />} />
                                </>
                            )}

                        </Routes>
                    </BrowserRouter>
                </ConfigProvider>
            )}
        </>
    );
}

export default App;


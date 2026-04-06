import React, { useEffect, useState } from "react";
import { Table, Radio, Select, Space, Tag, Card } from "antd";
import { GET_STOCK_STATUS } from "../apis/apis";
import MedicalLoader from "../widgets/loader";
import { WarningOutlined, HistoryOutlined, MedicineBoxOutlined } from "@ant-design/icons";

const { Option } = Select;

const StockStatus = () => {
    const [loader, set_loader] = useState(true);
    const [stockData, setStockData] = useState([]);
    const [filterType, setFilterType] = useState("all"); 
    const [expiryMonths, setExpiryMonths] = useState(6); 

    const FETCH_STOCK = async (type, months) => {
        set_loader(true);
        const API_RESPONSE = await GET_STOCK_STATUS(type, months);
        if (API_RESPONSE?.data?.success) {
            setStockData(API_RESPONSE?.data?.data || []);
        }
        set_loader(false);
    };

    useEffect(() => {
        FETCH_STOCK(filterType, expiryMonths);
    }, [filterType, expiryMonths]);

    const columns = [
        {
            title: "Item Name",
            dataIndex: "medicine_name",
            key: "medicine_name",
            render: (text) => <b style={{ color: '#1677ff' }}>{text}</b>,
            sorter: (a, b) => a.medicine_name.localeCompare(b.medicine_name),
        },
        {
            title: "Batch No.",
            dataIndex: "batch_no",
            key: "batch_no",
            render: (text) => <Tag color="blue">{text}</Tag>,
        },
        {
            title: "Expiry",
            dataIndex: "expiry_date",
            key: "expiry_date",
            render: (date) => {
                const isExpired = new Date(date) < new Date();
                return <span style={{ color: isExpired ? 'red' : 'inherit', fontWeight: isExpired ? 'bold' : 'normal' }}>
                    {new Date(date).toLocaleDateString('en-GB', { month: '2-digit', year: 'numeric' })}
                    {isExpired && " (Expired)"}
                </span>
            },
        },
        {
            title: "Current Stock",
            dataIndex: "current_qty",
            key: "current_qty",
            render: (qty) => (
                <Tag color={qty <= 10 ? "red" : "green"}>
                    {qty} Units
                </Tag>
            ),
            sorter: (a, b) => a.current_qty - b.current_qty,
        },
        {
            title: "MRP",
            dataIndex: "mrp",
            key: "mrp",
            render: (mrp) => `₹${parseFloat(mrp).toFixed(2)}`,
        }
    ];

    return (
        <Card>
            <div className="theme-content-head" style={{ marginBottom: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
                    <h3><MedicineBoxOutlined /> Stock Status</h3>
                    
                    <Space size="middle">
                        {/* Tab Filters */}
                        <Radio.Group 
                            value={filterType} 
                            onChange={(e) => setFilterType(e.target.value)}
                            buttonStyle="solid"
                        >
                            <Radio.Button value="all">All Stock</Radio.Button>
                            <Radio.Button value="low"><WarningOutlined /> Low Stock</Radio.Button>
                            <Radio.Button value="expiry"><HistoryOutlined /> Near Expiry</Radio.Button>
                        </Radio.Group>

                        {/* Dynamic Months Dropdown (Sirf Expiry par dikhega) */}
                        {filterType === 'expiry' && (
                            <Select 
                                defaultValue={6} 
                                style={{ width: 150 }} 
                                onChange={(value) => setExpiryMonths(value)}
                            >
                                <Option value={3}>Next 3 Months</Option>
                                <Option value={6}>Next 6 Months</Option>
                                <Option value={12}>Next 1 Year</Option>
                            </Select>
                        )}
                    </Space>
                </div>
            </div>

            {loader ? (
                <MedicalLoader />
            ) : (
                <Table 
                    columns={columns} 
                    dataSource={stockData} 
                    rowKey={(record) => record.id + record.batch_no} 
                    pagination={{ pageSize: 10 }}
                    bordered
                />
            )}
        </Card>
    );
};

export default StockStatus;
import React, { useEffect, useState } from "react";
import { Button, Popconfirm, Table, notification, Input } from "antd";
import { useNavigate } from "react-router-dom";
import dayjs from 'dayjs';
import { PURCHASE_DELETE, PURCHASES_LIST } from "../../apis/apis";
import { DeleteOutlined, EditOutlined, SmileOutlined } from "@ant-design/icons";
import MedicalLoader from "../../widgets/loader";

const PurchaseList = () => {
    const navigate = useNavigate();
    const [loader, set_loader] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [filteredData, setFilteredData] = useState([]);
    const [table_list, set_table_list] = useState([]);

    // 1. LIST API: डेटा लोड करना
    const LIST_API = async () => {
        set_loader(true);
        const API_RESPONSE = await PURCHASES_LIST(); 
        if (API_RESPONSE?.data?.status) {
            const data = API_RESPONSE?.data?.data || [];
            set_table_list(data);
            setFilteredData(data);
        }
        set_loader(false);
    };

    useEffect(() => {
        LIST_API();
    }, []);

    // 2. Search Logic (Safe and Enhanced)
    const handleSearch = (e) => {
        const query = e.target.value.toLowerCase();
        setSearchQuery(query);
        const filtered = table_list.filter(item => 
            (item.supplier_name?.toLowerCase().includes(query)) ||
            (item.invoice_no?.toLowerCase().includes(query)) ||
            (dayjs(item.purchase_date).format('DD-MM-YYYY').includes(query)) // तारीख से भी सर्च
        );
        setFilteredData(filtered);
    };

    
    const DELETE_API = async (id) => {
        set_loader(true);
        const API_RESPONSE = await PURCHASE_DELETE(id); 
        if (API_RESPONSE.data.status) {
            notification.open({
                message: "Success!!",
                description: "Purchase deleted and stock adjusted.",
                icon: <SmileOutlined style={{ color: "green" }} />,
            });
            LIST_API(); 
        } else {
            notification.error({ message: "Failed", description: "Could not delete bill" });
            set_loader(false);
        }
    };

    const columns = [
        {
            title: "Date",
            dataIndex: "purchase_date",
            key: "purchase_date",
            render: (date) => <b>{dayjs(date).format('DD-MM-YYYY')}</b>, 
            sorter: (a, b) => new Date(a.purchase_date) - new Date(b.purchase_date),
        },
        {
            title: "Invoice No",
            dataIndex: "invoice_no",
            key: "invoice_no",
        },
        {
            title: "Supplier Name",
            dataIndex: "supplier_name", 
            key: "supplier_name",
        },
        {
            title: "Net Amount",
            dataIndex: "net_amount",
            key: "net_amount",
            render: (amt) => <span style={{ color: '#1677ff', fontWeight: 'bold' }}>₹ {amt}</span>,
        },
        {
            title: "Action",
            key: "Action",
            width: 150,
            render: (text, record) => (
                <div style={{ display: 'flex', gap: '10px' }}>
                    <Button
                        type="primary"
                        ghost
                        size="small"
                        icon={<EditOutlined />}
                        onClick={() => navigate("/purchase-update/" + btoa(record.id))}
                    >
                        Edit
                    </Button>

                    <Popconfirm
                        title="Delete Purchase"
                        description="Are you sure? This will reverse the stock."
                        onConfirm={() => DELETE_API((record.id))}
                        okText="Yes"
                        cancelText="No"
                    >
                        <Button type="primary" size="small" danger icon={<DeleteOutlined />}>
                            Delete
                        </Button>
                    </Popconfirm>
                </div>
            ),
        },
    ];

    return (
        <div>
            <div className="theme-content-head" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
                <h3>Purchase List</h3>
                <Button type="primary" onClick={() => navigate("/purchase-add")}>
                    + New Purchase
                </Button>
            </div>
            
            <div className="input-box" style={{ marginBottom: '20px' }}>
                <Input
                    placeholder="Search by Supplier, Invoice or Date (DD-MM-YYYY)..."
                    value={searchQuery}
                    onChange={handleSearch}
                    style={{ width: '100%' }}
                />
            </div>

            {loader ? <MedicalLoader /> : <Table columns={columns} dataSource={filteredData} rowKey="id" />}
        </div>
    );
};

export default PurchaseList;
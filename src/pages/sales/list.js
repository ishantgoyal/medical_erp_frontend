import React, { useEffect, useState } from "react";
import { Button, Popconfirm, Table, notification, Input } from "antd";
import { useNavigate } from "react-router-dom";
import dayjs from 'dayjs';
import { SALES_DELETE, SALES_LIST } from "../../apis/apis";
import { DeleteOutlined, EditOutlined, SmileOutlined, PrinterOutlined } from "@ant-design/icons";
import MedicalLoader from "../../widgets/loader";

const SaleList = () => {
    const navigate = useNavigate();
    const [loader, set_loader] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [filteredData, setFilteredData] = useState([]);
    const [table_list, set_table_list] = useState([]);


    const LIST_API = async () => {
        set_loader(true);
        try {
            const API_RESPONSE = await SALES_LIST();
            if (API_RESPONSE?.data?.status) {
                const data = API_RESPONSE?.data?.data || [];
                set_table_list(data);
                setFilteredData(data);
            }
        } catch (err) {
            console.error("Sales fetch error:", err);
        }
        set_loader(false);
    };

    useEffect(() => {
        LIST_API();
    }, []);

    // 2. Search Logic (Patient, Invoice ya Date se search)
    const handleSearch = (e) => {
        const query = e.target.value.toLowerCase();
        setSearchQuery(query);
        const filtered = table_list.filter(item =>
            (item.patient_name?.toLowerCase().includes(query)) ||
            (item.invoice_no?.toLowerCase().includes(query)) ||
            (dayjs(item.bill_date).format('DD-MM-YYYY').includes(query))
        );
        setFilteredData(filtered);
    };

    // 3. Delete Sales API (Stock reverse ho jayega backend se)
    const DELETE_API = async (id) => {
        set_loader(true);
        try {
            const API_RESPONSE = await SALES_DELETE(id);
            if (API_RESPONSE.data.status) {
                notification.open({
                    message: "Deleted!!",
                    description: "Bill deleted and stock adjusted.",
                    icon: <SmileOutlined style={{ color: "green" }} />,
                });
                LIST_API(); // List refresh
            } else {
                notification.error({ message: "Failed", description: "Could not delete bill" });
                set_loader(false);
            }
        } catch (err) {
            console.error(err);
            set_loader(false);
        }
    };

    const columns = [
        {
            title: "Date",
            dataIndex: "bill_date", // Sales API mein bill_date aa raha hai
            key: "bill_date",
            render: (date) => <b>{dayjs(date).format('DD-MM-YYYY')}</b>,
            sorter: (a, b) => new Date(a.bill_date) - new Date(b.bill_date),
        },
        {
            title: "BILL NO",
            dataIndex: "invoice_no",
            key: "invoice_no",
        },
        {
            title: "Patient Name",
            dataIndex: "patient_name", // Purchase mein Supplier tha, yahan Patient
            key: "patient_name",
        },
        {
            title: "Net Amount",
            dataIndex: "grand_total", // Sales Header mein grand_total bhej rahe hain hum
            key: "grand_total",
            render: (amt) => <span style={{ color: '#52c41a', fontWeight: 'bold' }}>₹ {amt}</span>,
        },
        {
            title: "Action",
            key: "Action",
            width: 250,
            render: (text, record) => (
                <div style={{ display: 'flex', gap: '8px' }}>
                    {/* Print Button (Optional par zaroori hai sales mein) */}
                    <Button
                        size="small"
                        icon={<PrinterOutlined />}
                        onClick={() => navigate("/sale-print/" + btoa(record.id))}
                    >
                        Print
                    </Button>

                    <Button
                        type="primary"
                        ghost
                        size="small"
                        icon={<EditOutlined />}
                        onClick={() => navigate("/sales-update/" + btoa(record.id))}
                    >
                        Edit
                    </Button>

                    <Popconfirm
                        title="Delete Sale"
                        description="Are you sure? This will add stock back."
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
                <h3>Sales History</h3>
                <Button type="primary" style={{ background: '#52c41a', borderColor: '#52c41a' }} onClick={() => navigate("/addsales")}>
                    + New Sale (Bill)
                </Button>
            </div>

            <div className="input-box" style={{ marginBottom: '20px' }}>
                <Input
                    placeholder="Search by Patient, Invoice or Date (DD-MM-YYYY)..."
                    value={searchQuery}
                    onChange={handleSearch}
                    style={{ width: '100%' }}
                />
            </div>

            {loader ? (
                <MedicalLoader />
            ) : (
                <Table
                    columns={columns}
                    dataSource={filteredData}
                    rowKey="id"
                    pagination={{ pageSize: 10 }}
                />
            )}
        </div>
    );
};

export default SaleList;
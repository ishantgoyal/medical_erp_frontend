import React, { useEffect, useState } from "react";
import { Button, Popconfirm, Table, notification,} from "antd";
import { useNavigate } from "react-router-dom";
import { GET_SUPPLIERS_API,  SUPPLIER_DELETE, } from "../../apis/apis";
import { DeleteOutlined, EditOutlined, SmileOutlined } from "@ant-design/icons";
import MedicalLoader from "../../widgets/loader";

const SupplierList = () => {
    const navigate = useNavigate();
    const [loader, set_loader] = useState(true);
    const [filteredData, setFilteredData] = useState([]);
    const [table_list, set_table_list] = useState([]);

    const LIST_API = async () => {
        set_loader(true);
        const API_RESPONSE = await GET_SUPPLIERS_API();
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

    
    const DELETE_API = async (id) => {
        set_loader(true);
        const API_RESPONSE = await SUPPLIER_DELETE(id);
        if (API_RESPONSE.data.status) {
            notification.open({
                message: "Success!!",
                description: "Supplier deleted Successfully.",
                icon: <SmileOutlined style={{ color: "green" }} />,
            });
            LIST_API();
        } else {
            notification.error({ message: "Failed", description: "Could not delete supplier" });
            set_loader(false);
        }
    };

    const columns = [
        {
            title: "Supplier Name",
            dataIndex: "name",
            key: "name",
            sorter: (a, b) => a.name.localeCompare(b.name),
            render: (text) => <b style={{ color: '#1677ff' }}>{text}</b>,
        },
        {
            title: "Mobile Number",
            dataIndex: "mobile",
            key: "mobile",
            render: (text) => <span style={{ color: '#8c8c8c' }}>{text}</span>,
        },
        {
            title: "Address",
            dataIndex: "address",
            key: "address",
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
                        onClick={() => navigate("/update-supplier/" + btoa(record.id))}
                    >
                        Edit
                    </Button>

                    <Popconfirm
                        title="Delete Product"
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
                <h3>Supplier List</h3>
                <Button type="primary" onClick={() => navigate("/add-new-supplier")}>
                    + New Supplier
                </Button>
            </div>

            {loader ? <MedicalLoader /> : <Table columns={columns} dataSource={filteredData} rowKey="id" />}
        </div>
    );
};

export default SupplierList;
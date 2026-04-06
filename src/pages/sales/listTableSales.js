import React from 'react';
import { Table, Button } from 'antd';
import { DeleteOutlined } from '@ant-design/icons';

const SalesItemTable = ({ items, onDelete }) => {
    const columns = [
        { title: 'SN', render: (t, r, i) => i + 1, width: 45 },
        { 
            title: 'PRODUCT', 
            dataIndex: 'medicine_name', 
            width: 180, 
            fixed: 'left',
            render: (text, r) => (
                <div>
                    <div style={{ fontWeight: 'bold' }}>{text}</div>
                    <div style={{ fontSize: '10px', color: '#888' }}>{r.product_type} | {r.pack}</div>
                </div>
            )
        },
        { title: 'BATCH', dataIndex: 'batch_no', width: 90 },
        { title: 'EXP', dataIndex: 'expiry', width: 70 },
        { title: 'QTY', dataIndex: 'qty', width: 60, align: 'center' }, 
        { 
            title: 'MRP', 
            dataIndex: 'mrp', 
            width: 80, 
            render: (t) => <span style={{ color: '#8c8c8c' }}>₹{t}</span> 
        },
        { 
            title: 'S.RATE', 
            dataIndex: 'rate', 
            width: 85, 
            render: (t) => <b>₹{t}</b> 
        },
        { 
            title: 'CGST', 
            width: 85,
            render: (r) => (
                <div style={{ fontSize: '11px' }}>
                    <div style={{ color: '#888' }}>{r.cgst_percent}%</div>
                    <div style={{ fontWeight: 'bold' }}>{r.cgst_amount}</div>
                </div>
            ) 
        },
        { 
            title: 'SGST', 
            width: 85,
            render: (r) => (
                <div style={{ fontSize: '11px' }}>
                    <div style={{ color: '#888' }}>{r.sgst_percent}%</div>
                    <div style={{ fontWeight: 'bold' }}>{r.sgst_amount}</div>
                </div>
            ) 
        },
        { title: 'TAX', dataIndex: 'tax_amount', width: 75, render: t => <span style={{color:'red'}}>{t}</span> },
        { title: 'TOTAL', dataIndex: 'display_total', width: 100, render: t => <b style={{ color: '#135200' }}>₹{t}</b> },
        { 
            title: 'ACT', 
            width: 50, 
            fixed: 'right', 
            align: 'center',
            render: (_, r) => <Button type="text" danger icon={<DeleteOutlined />} onClick={() => onDelete(r.key)} />
        }
    ];

    return (
        <div style={{ background: 'white', padding: '5px', borderRadius: '4px' }}>
            <Table 
                dataSource={items} 
                columns={columns} 
                pagination={false} 
                size="small" 
                bordered 
                scroll={{ y: 350, x: 1100 }} 
                rowKey="key"
            />
        </div>
    );
};

export default SalesItemTable;
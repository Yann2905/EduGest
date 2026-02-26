import { Table } from 'antd';

// Ce composant remplace <Table> partout dans l'application
// Il rend automatiquement toutes les tables scrollables sur mobile
export default function TableResponsive({ columns, dataSource, ...props }) {
    return (
        <div style={{ overflowX: 'auto', width: '100%' }}>
            <Table
                columns={columns}
                dataSource={dataSource}
                scroll={{ x: 'max-content' }}
                pagination={{
                    pageSize: 10,
                    showSizeChanger: true,
                    showTotal: (total) => `Total : ${total} éléments`,
                    responsive: true,
                }}
                {...props}
            />
        </div>
    );
}
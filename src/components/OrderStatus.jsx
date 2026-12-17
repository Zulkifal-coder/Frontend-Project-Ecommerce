// Name: YOUR NAME | Reg No: YOUR-REG-NO
const CLASSES = { placed: 'tag-low', shipped: 'tag-info', delivered: 'tag-ok', cancelled: 'tag-out' };

export default function OrderStatus({ status }) {
  return <span className={`tag ${CLASSES[status] || ''}`}>{status}</span>;
}

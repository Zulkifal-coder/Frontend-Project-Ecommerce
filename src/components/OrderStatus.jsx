// Name: Zulkefel | Reg No: 2600004
const CLASSES = { placed: 'tag-low', shipped: 'tag-info', delivered: 'tag-ok', cancelled: 'tag-out' };

export default function OrderStatus({ status }) {
  return <span className={`tag ${CLASSES[status] || ''}`}>{status}</span>;
}

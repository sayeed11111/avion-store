import { sortOptions } from '../data/products.js'
import Dropdown from './Dropdown.jsx'

export default function SortSelect({ value, onChange }) {
  return (
    <div className="sort">
      <Dropdown
        label="Sort by"
        value={value}
        onChange={onChange}
        align="right"
        options={sortOptions.map((o) => ({ value: o.slug, label: o.label }))}
      />
    </div>
  )
}

import MaterialForm from '../components/materials/MaterialForm'

function TambahBahanBaku({ materials, saveMaterial }) {
  return (
    <MaterialForm
      mode="add"
      materials={materials}
      saveMaterial={saveMaterial}
    />
  )
}

export default TambahBahanBaku

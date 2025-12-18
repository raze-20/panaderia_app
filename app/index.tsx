import React, { useState, useRef } from 'react';
import { StyleSheet, Text, View, SafeAreaView, TouchableOpacity, Modal, TextInput, PanResponder, Keyboard } from 'react-native';
import { FontAwesome, MaterialIcons } from '@expo/vector-icons';

export default function Index() {
  // 1. Estado principal
  const [productos, setProductos] = useState([
    { id: '1', nombre: 'Pan Dulce', precio: 15.00, cantidad: 0 },
    { id: '2', nombre: 'Bolillo', precio: 5.00, cantidad: 0 },
    { id: '3', nombre: 'Cocol', precio: 12.00, cantidad: 0 },
  ]);

  // Estados para Modales
  const [modalPreciosVisible, setModalPreciosVisible] = useState(false);
  const [modalQtyVisible, setModalQtyVisible] = useState(false);
  const [productoSeleccionado, setProductoSeleccionado] = useState(null);
  const [tempQty, setTempQty] = useState('');
  const [tempPrecios, setTempPrecios] = useState([...productos]);

  const total = productos.reduce((acc, p) => acc + (p.precio * p.cantidad), 0);

  // 2. Lógica de Modificación
  const modificarCantidad = (index, cambio) => {
    const nuevos = [...productos];
    const nuevaCant = nuevos[index].cantidad + cambio;
    if (nuevaCant >= 0) {
      nuevos[index].cantidad = nuevaCant;
      setProductos(nuevos);
    }
  };

  const guardarCantidadManual = () => {
    const num = parseInt(tempQty) || 0; // Solo enteros
    const nuevos = productos.map(p => 
      p.id === productoSeleccionado.id ? { ...p, cantidad: num } : p
    );
    setProductos(nuevos);
    setModalQtyVisible(false);
    Keyboard.dismiss();
  };

  // 3. Componente de Tarjeta
  const TarjetaProducto = ({ producto, index }) => {
    const panResponder = useRef(
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onPanResponderRelease: (e, gestureState) => {
          if (gestureState.dy < -30) modificarCantidad(index, 1);
          else if (gestureState.dy > 30) modificarCantidad(index, -1);
        },
      })
    ).current;

    return (
      <View {...panResponder.panHandlers} style={styles.card}>
        <View>
          <Text style={styles.productName}>{producto.nombre}</Text>
          <Text style={styles.productPrice}>${producto.precio.toFixed(2)}</Text>
        </View>
        
        {/* El número ahora es un botón para editar manualmente */}
        <TouchableOpacity 
          style={styles.qtyBadge} 
          onPress={() => {
            setProductoSeleccionado(producto);
            setTempQty(producto.cantidad.toString());
            setModalQtyVisible(true);
          }}
        >
          <Text style={styles.qtyText}>{producto.cantidad}</Text>
          <Text style={styles.editHint}>toca para editar</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>🍞 Panadería</Text>
        <TouchableOpacity onPress={() => { setTempPrecios([...productos]); setModalPreciosVisible(true); }}>
          <MaterialIcons name="settings" size={28} color="#666" />
        </TouchableOpacity>
      </View>

      <View style={styles.columnContainer}>
        {productos.map((item, index) => (
          <TarjetaProducto key={item.id} producto={item} index={index} />
        ))}
      </View>

      <View style={styles.footer}>
        <Text style={styles.totalValue}>Total: ${total.toFixed(2)}</Text>
        <TouchableOpacity style={styles.resetBtn} onPress={() => setProductos(productos.map(p => ({...p, cantidad: 0})))}>
          <FontAwesome name="refresh" size={20} color="white" />
        </TouchableOpacity>
      </View>

      {/* MODAL 1: EDITAR PRECIOS */}
      <Modal visible={modalPreciosVisible} animationType="fade" transparent={true}>
        <View style={styles.modalCentered}>
          <View style={styles.modalView}>
            <Text style={styles.modalTitle}>Ajustar Precios</Text>
            {tempPrecios.map((p, idx) => (
              <View key={p.id} style={styles.inputRow}>
                <Text>{p.nombre}:</Text>
                <TextInput 
                  style={styles.input}
                  keyboardType="numeric"
                  defaultValue={p.precio.toString()}
                  onChangeText={(val) => {
                    const copia = [...tempPrecios];
                    copia[idx].precio = parseFloat(val) || 0;
                    setTempPrecios(copia);
                  }}
                />
              </View>
            ))}
            <TouchableOpacity style={styles.saveBtn} onPress={() => { setProductos(tempPrecios); setModalPreciosVisible(false); }}>
              <Text style={styles.saveBtnText}>Guardar Cambios</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* MODAL 2: CANTIDAD MANUAL */}
      <Modal visible={modalQtyVisible} animationType="slide" transparent={true}>
        <View style={styles.modalCentered}>
          <View style={styles.modalViewSmall}>
            <Text style={styles.modalTitle}>Cantidad de {productoSeleccionado?.nombre}</Text>
            <TextInput 
              style={styles.inputLarge}
              keyboardType="number-pad"
              autoFocus={true}
              value={tempQty}
              onChangeText={(val) => setTempQty(val.replace(/[^0-9]/g, ''))} // Solo permite números enteros
            />
            <View style={styles.modalActions}>
                <TouchableOpacity style={styles.cancelBtn} onPress={() => setModalQtyVisible(false)}>
                    <Text>Cancelar</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.saveBtn} onPress={guardarCantidadManual}>
                    <Text style={styles.saveBtnText}>Aceptar</Text>
                </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0F2F5' },
  header: { flexDirection: 'row', justifyContent: 'space-between', padding: 25, alignItems: 'center', marginTop: 10 },
  title: { fontSize: 30, fontWeight: 'bold' },
  columnContainer: { flex: 1, paddingHorizontal: 20 },
  card: {
    backgroundColor: '#FFF',
    height: '28%',
    borderRadius: 25,
    marginBottom: 15,
    padding: 25,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8
  },
  productName: { fontSize: 24, fontWeight: 'bold' },
  productPrice: { fontSize: 18, color: '#2ECC71', marginTop: 5 },
  qtyBadge: { alignItems: 'center', backgroundColor: '#F8F9FA', padding: 12, borderRadius: 20, width: 100, borderWidth: 1, borderColor: '#EEE' },
  qtyText: { fontSize: 34, fontWeight: 'bold', color: '#333' },
  editHint: { fontSize: 9, color: '#AAA', textTransform: 'uppercase', marginTop: 2 },
  footer: { backgroundColor: '#34495E', padding: 30, borderTopLeftRadius: 30, borderTopRightRadius: 30, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  totalValue: { fontSize: 28, color: '#FFF', fontWeight: 'bold' },
  resetBtn: { backgroundColor: '#E74C3C', padding: 15, borderRadius: 50 },
  
  // Estilos Modales
  modalCentered: { flex: 1, justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.6)' },
  modalView: { margin: 20, backgroundColor: 'white', borderRadius: 25, padding: 30 },
  modalViewSmall: { margin: 40, backgroundColor: 'white', borderRadius: 25, padding: 25, alignItems: 'center' },
  modalTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 20 },
  inputRow: { flexDirection: 'row', justifyContent: 'space-between', width: '100%', marginBottom: 15 },
  input: { borderBottomWidth: 1, borderColor: '#DDD', width: 80, textAlign: 'right', fontSize: 18 },
  inputLarge: { fontSize: 50, fontWeight: 'bold', borderBottomWidth: 2, borderColor: '#2ECC71', width: '80%', textAlign: 'center', marginBottom: 20 },
  modalActions: { flexDirection: 'row', gap: 15 },
  saveBtn: { backgroundColor: '#2ECC71', paddingVertical: 12, paddingHorizontal: 25, borderRadius: 12 },
  cancelBtn: { paddingVertical: 12, paddingHorizontal: 25 },
  saveBtnText: { color: 'white', fontWeight: 'bold' }
});
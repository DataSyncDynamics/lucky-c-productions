/* eslint-disable @typescript-eslint/no-namespace */
import type { Object3DNode, MaterialNode, BufferGeometryNode } from '@react-three/fiber'
import type { Group, Mesh, Points, AmbientLight, DirectionalLight, PointLight, BoxGeometry, OctahedronGeometry, BufferGeometry, MeshStandardMaterial, PointsMaterial, BufferAttribute } from 'three'

declare module '@react-three/fiber' {
  interface ThreeElements {
    group: Object3DNode<Group, typeof Group>
    mesh: Object3DNode<Mesh, typeof Mesh>
    points: Object3DNode<Points, typeof Points>
    ambientLight: Object3DNode<AmbientLight, typeof AmbientLight>
    directionalLight: Object3DNode<DirectionalLight, typeof DirectionalLight>
    pointLight: Object3DNode<PointLight, typeof PointLight>
    boxGeometry: BufferGeometryNode<BoxGeometry, typeof BoxGeometry>
    octahedronGeometry: BufferGeometryNode<OctahedronGeometry, typeof OctahedronGeometry>
    bufferGeometry: BufferGeometryNode<BufferGeometry, typeof BufferGeometry>
    meshStandardMaterial: MaterialNode<MeshStandardMaterial, typeof MeshStandardMaterial>
    pointsMaterial: MaterialNode<PointsMaterial, typeof PointsMaterial>
    bufferAttribute: Object3DNode<BufferAttribute, typeof BufferAttribute>
  }
}

export {}

-- Limpiar datos anteriores y reiniciar contadores de ID
TRUNCATE TABLE asignacion_turno, detalle_combinacion, usuario, combinacion, turno RESTART IDENTITY CASCADE;

-- Turnos base
INSERT INTO turno (nombre, hora_inicio, hora_fin, color) VALUES
('Mañana', '07:00:00', '15:00:00', '#81C784'),   -- verde
('Tarde',  '15:00:00', '23:00:00', '#64B5F6'),   -- azul
('Noche',  '23:00:00', '07:00:00', '#FFB74D'),   -- naranja
('Libre',  '00:00:00', '00:00:00', '#E57373');   -- rojo

-- Combinaciones de rotación
INSERT INTO combinacion (nombre, descripcion) VALUES
('Tsb1', 'Rotación verde: inicio en turno de mañana'),
('Tsb2', 'Rotación azul: inicio en turno de tarde'),
('Tsb3', 'Rotación amarilla: inicio en turno de noche'),
('Tsb4', 'Rotación naranja: inicio con día libre'),
('Tsb5', 'Rotación mixta');

-- Detalle de combinaciones (patrones)
INSERT INTO detalle_combinacion (id_combinacion, dia_ciclo, id_turno) VALUES
-- Tsb1
(1,1,1),(1,2,1),(1,3,1),(1,4,2),(1,5,2),(1,6,4),(1,7,4),
-- Tsb2
(2,1,2),(2,2,2),(2,3,2),(2,4,3),(2,5,3),(2,6,4),(2,7,4),
-- Tsb3
(3,1,3),(3,2,3),(3,3,3),(3,4,1),(3,5,1),(3,6,4),(3,7,4),
-- Tsb4
(4,1,4),(4,2,4),(4,3,1),(4,4,1),(4,5,2),(4,6,2),(4,7,3),
-- Tsb5
(5,1,1),(5,2,2),(5,3,3),(5,4,4),(5,5,1),(5,6,2),(5,7,3);

-- Usuarios
INSERT INTO usuario (nombre, rut_dni, cargo, activo, id_combinacion) VALUES
('Luis Torres', '12345678-9', 'Supervisor', 1, 1),
('Ana Pérez', '98765432-1', 'Operaria', 1, 2),
('Carlos Díaz', '11223344-5', 'Operario', 1, 3),
('María Gómez', '55667788-0', 'Técnica', 1, 4),
('Jorge Rivas', '10293847-6', 'Operario', 1, 5);

-- Asignaciones de turnos (Fechas actuales: Diciembre 2025)
-- Luis Torres (Tsb1)
INSERT INTO asignacion_turno (id_usuario, fecha, id_turno) VALUES
(1, CURRENT_DATE, 1),
(1, CURRENT_DATE + 1, 1),
(1, CURRENT_DATE + 2, 2),
(1, CURRENT_DATE + 3, 2),
(1, CURRENT_DATE + 4, 4),
(1, CURRENT_DATE + 5, 4),
(1, CURRENT_DATE + 6, 1);

-- Ana Pérez (Tsb2)
INSERT INTO asignacion_turno (id_usuario, fecha, id_turno) VALUES
(2, CURRENT_DATE, 2),
(2, CURRENT_DATE + 1, 2),
(2, CURRENT_DATE + 2, 3),
(2, CURRENT_DATE + 3, 3),
(2, CURRENT_DATE + 4, 4),
(2, CURRENT_DATE + 5, 4),
(2, CURRENT_DATE + 6, 2);

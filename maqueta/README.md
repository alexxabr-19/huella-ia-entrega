# Huella IA

**Semana 1 de IA – Trayecto 2**  
Maqueta navegable y flujo de interacción.

Huella IA es una propuesta de asistente para orientar a los dueños de perros y gatos sobre el cuidado básico de sus mascotas. No sustituye al veterinario.

## Cómo probar la maqueta

1. Abre `index.html` en un navegador. No requiere instalar dependencias.
2. Verifica el estado vacío y el aviso de límites.
3. Prueba las cuatro consultas sugeridas: cuidado dental, hidratación, actividad física e higiene del arenero. Observa el estado cargando, la respuesta y el enlace a la fuente.
4. Escribe manualmente “¿Cuánta agua debe tomar mi perro?”. Comprueba que reconoce esta variante.
5. Escribe una consulta fuera de la base, como “¿Qué medicamentos le doy a mi perro?”. Debe aparecer el estado de error con orientación hacia un veterinario.
6. Selecciona “Hablar con un veterinario” para ver la salida a ayuda humana.
7. Usa “Nueva conversación” para volver al estado vacío.
8. Entra a “Flujo de interacción” para ver el recorrido completo.

## Archivos

- `index.html`: interfaz del asistente.
- `styles.css`: diseño y adaptación a móviles.
- `app.js`: base de conocimiento local y simulación de las interacciones.
- `flujo.html`: diagrama del recorrido.
- `prueba-equipo.md`: comentarios de compañeros, correcciones aplicadas y revisión pendiente.

## Fuentes

- American Veterinary Medical Association (AVMA), *Pet dental care*: https://avma.org/petdental
- ASPCA, *General Dog Care*: https://www.aspca.org/pet-care/dog-care/general-dog-care
- ASPCA, *General Cat Care*: https://www.aspca.org/pet-care/cat-care/general-cat-care

## Alcance

La maqueta no utiliza un modelo de IA, no realiza diagnósticos ni gestiona citas. Reconoce preguntas predefinidas de cuatro temas y algunas variantes. Si no encuentra coincidencia, muestra un error honesto. El botón de ayuda guía al usuario para buscar una clínica veterinaria por su cuenta.

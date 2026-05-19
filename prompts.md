# Prompts utilizados

## Prompt 1 - Análisis funcional y técnico

Necesito implementar dos endpoints backend en Node.js y TypeScript para gestionar candidatos dentro de un flujo de entrevistas.

Endpoints requeridos:

1. GET /positions/:id/candidates
Debe devolver todos los candidatos asociados a una posición determinada.
Por cada candidato se debe incluir:
- Nombre completo
- Etapa actual del proceso de entrevistas
- Puntuación promedio calculada a partir de entrevistas realizadas

2. PUT /candidates/:id/stage
Debe permitir actualizar la etapa actual del proceso para un candidato.

Quiero implementar la solución aplicando:
- TDD
- separación de responsabilidades
- buenas prácticas de arquitectura
- estructura basada en routes, controllers y services
- código mantenible y escalable


## Prompt 2 - análisis de arquitectura actual
Analiza la arquitectura actual del backend y ayúdame a implementar dos nuevos endpoints respetando la estructura existente.

Quiero mantener separación de responsabilidades entre:
- routes
- controllers
- services

Necesito identificar:
- cómo se registran las rutas
- cómo se organizan los controladores
- cómo se accede a la base de datos
- cómo están modeladas las entidades relacionadas con Candidate, Application, Position e Interview

También quiero identificar el mejor lugar para implementar:
- GET /positions/:id/candidates
- PUT /candidates/:id/stage


## Prompt 3 - análisis del modelo de datos
Revisa el modelo de datos del proyecto y confirma los nombres reales de las entidades y campos necesarios para implementar estos endpoints:

- GET /positions/:id/candidates
- PUT /candidates/:id/stage

Necesito identificar específicamente:
- cómo se llama el modelo de candidatos
- cómo se llama el modelo de aplicaciones/postulaciones
- cómo se relaciona una posición con sus candidatos
- dónde se guarda la etapa actual del proceso
- dónde se guardan las entrevistas
- cómo se guarda el score de cada entrevista

No implementes código todavía. Solo analiza el modelo de datos y dime qué campos debería usar.

## Prompt 4 - Tests incrementales sobre implementación existente
Ya existe una implementación inicial para los endpoints de candidatos y posiciones.

Quiero aplicar TDD de forma incremental: primero revisa el código implementado y luego genera tests que cubran la lógica principal de negocio.

Necesito tests para:

1. GET /positions/:id/candidates
- debe devolver candidatos asociados a una posición
- debe incluir fullName usando firstName y lastName
- debe incluir currentInterviewStep
- debe incluir el nombre del InterviewStep si está disponible
- debe calcular averageScore usando los scores de entrevistas asociadas
- debe devolver averageScore null si no hay entrevistas con score

2. PUT /candidates/:id/stage
- debe actualizar currentInterviewStep de la Application correspondiente
- debe validar que currentInterviewStep exista en el body
- debe validar que positionId exista en el body si el endpoint necesita identificar la Application por candidateId y positionId
- debe manejar el caso donde no existe una Application para ese candidato

No modifiques todavía la implementación principal salvo que sea necesario para hacerla testeable.
Primero crea o propone los tests respetando la estructura actual del proyecto.

## Prompt 5 - implementar el GET /positions/:id/candidates
Implementa el endpoint GET /positions/:id/candidates respetando la arquitectura actual del proyecto.

Necesito:
- route
- controller
- service

El endpoint debe:
- recibir positionId desde req.params.id
- buscar Applications asociadas a esa posición
- incluir datos del Candidate
- incluir InterviewStep
- incluir Interviews asociadas

La respuesta debe devolver:
- candidateId
- fullName usando firstName + lastName
- currentInterviewStep
- currentInterviewStepName
- averageScore calculado a partir de Interview.score

Si no hay entrevistas con score:
- averageScore debe ser null

Quiero una implementación clara y mantenible usando Prisma.
No uses lógica pesada dentro del controller.

## Prompt 6 - Revisión y mejora del endpoint GET

Revisa la implementación actual de GET /positions/:id/candidates y evalúa si respeta buenas prácticas.

Quiero validar:
- separación correcta entre controller y service
- que no haya lógica pesada en el controller
- que el cálculo de averageScore sea seguro
- que se filtren scores null correctamente
- que el mapping de respuesta sea claro
- que la query de Prisma sea eficiente y legible

Si encuentras problemas:
- propón pequeñas mejoras
- evita sobreingeniería
- mantén la arquitectura actual del proyecto

## Prompt 7 - Implementación PUT /candidates/:id/stage

Implementa el endpoint PUT /candidates/:id/stage respetando la arquitectura actual del proyecto.

El endpoint debe:
- recibir candidateId desde req.params.id
- recibir positionId y currentInterviewStep desde req.body
- buscar la Application asociada al candidateId y positionId
- actualizar el campo currentInterviewStep
- devolver la aplicación actualizada o una respuesta clara

Quiero que la lógica de negocio quede en el service y que el controller solo maneje request, response y errores.
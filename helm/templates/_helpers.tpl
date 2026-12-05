{{/*
Reusable template snippets (files starting with "_" produce no Kubernetes object).
Label names follow the Kubernetes convention (app.kubernetes.io/...).
*/}}

{{/*
Labels that identify this release's pods. The Deployment and the Service select pods by them.
Never change them after the first install: a Deployment's selector cannot be changed.
*/}}
{{- define "ui.selectorLabels" -}}
app.kubernetes.io/name: {{ .Chart.Name }}
app.kubernetes.io/instance: {{ .Release.Name }}
{{- end }}

{{/*
All labels we put on every object: the selector labels plus some information.
*/}}
{{- define "ui.labels" -}}
{{ include "ui.selectorLabels" . }}
app.kubernetes.io/version: {{ .Chart.AppVersion | quote }}
app.kubernetes.io/managed-by: {{ .Release.Service }}
{{- end }}

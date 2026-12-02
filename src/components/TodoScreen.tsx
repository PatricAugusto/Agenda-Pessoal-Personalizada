import { useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  ListChecks,
  Pause,
  Pencil,
  Plus,
  Play,
  RotateCcw,
  Trash2,
} from 'lucide-react-native';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { formatDateKey, parseDateKey } from '../lib/appointments';
import { useTodos } from '../providers/TodosProvider';
import { styles } from '../styles/todo.styles';
import { colors } from '../theme/colors';
import { ArkaBrand } from './ArkaBrand';
import { BottomNavigation } from './BottomNavigation';
import { GlassCanvas, GlassSurface } from './GlassSurface';

const maximumTodoTitleLength = 120;

function getDateLabel(date: string, today: string) {
  const parsedDate = parseDateKey(date);
  if (!parsedDate) {
    return date;
  }
  if (date === today) {
    return `Hoje, ${new Intl.DateTimeFormat('pt-BR', {
      day: 'numeric',
      month: 'long',
    }).format(parsedDate)}`;
  }

  return new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(parsedDate);
}

function shiftDate(date: string, days: number) {
  const parsedDate = parseDateKey(date);
  if (!parsedDate) {
    return date;
  }
  parsedDate.setDate(parsedDate.getDate() + days);
  return formatDateKey(parsedDate);
}

export function TodoScreen() {
  const {
    todos,
    templates,
    selectedDate,
    isLoading,
    loadError,
    setSelectedDate,
    addTodo,
    addTodoTemplate,
    toggleTodo,
    removeTodo,
    setTodoTemplateActive,
    updateTodoTemplate,
    reloadTodos,
  } = useTodos();
  const [titleInput, setTitleInput] = useState('');
  const [templateInput, setTemplateInput] = useState('');
  const [templateDraft, setTemplateDraft] = useState<{
    id: string;
    title: string;
  } | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [templateError, setTemplateError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const todayKey = formatDateKey(new Date());
  const completedCount = todos.filter((todo) => todo.isCompleted).length;
  const progress = todos.length === 0 ? 0 : completedCount / todos.length;

  async function handleAddTodo() {
    setActionError(null);
    setIsSaving(true);
    try {
      await addTodo(titleInput);
      setTitleInput('');
    } catch (error) {
      console.error('Não foi possível adicionar a tarefa.', error);
      setActionError(
        error instanceof Error
          ? error.message
          : 'Não foi possível adicionar a tarefa. Tente novamente.',
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleSaveTemplate() {
    const title = templateDraft?.title ?? templateInput;
    setTemplateError(null);
    setIsSaving(true);
    try {
      if (templateDraft) {
        await updateTodoTemplate(templateDraft.id, title);
        setTemplateDraft(null);
      } else {
        await addTodoTemplate(title);
        setTemplateInput('');
      }
    } catch (error) {
      console.error('Não foi possível salvar a rotina diária.', error);
      setTemplateError(
        error instanceof Error
          ? error.message
          : 'Não foi possível salvar a rotina. Tente novamente.',
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleTemplateActive(
    templateId: string,
    isActive: boolean,
  ) {
    setTemplateError(null);
    setIsSaving(true);
    try {
      await setTodoTemplateActive(templateId, isActive);
    } catch (error) {
      console.error('Não foi possível atualizar a rotina diária.', error);
      setTemplateError('Não foi possível atualizar a rotina. Tente novamente.');
    } finally {
      setIsSaving(false);
    }
  }

  async function handleToggleTodo(todoId: string, isCompleted: boolean) {
    setTemplateError(null);
    setIsSaving(true);
    try {
      await toggleTodo(todoId, isCompleted);
    } catch (error) {
      console.error('Não foi possível atualizar a tarefa.', error);
      setActionError('Não foi possível atualizar a tarefa. Tente novamente.');
    } finally {
      setIsSaving(false);
    }
  }

  async function handleRemoveTodo(todoId: string) {
    setActionError(null);
    setIsSaving(true);
    try {
      await removeTodo(todoId);
    } catch (error) {
      console.error('Não foi possível excluir a tarefa.', error);
      setActionError('Não foi possível excluir a tarefa. Tente novamente.');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <GlassCanvas>
      <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.header}>
            <ArkaBrand />
            <View style={styles.todayBadge}>
              <View style={styles.statusDot} />
              <Text style={styles.todayBadgeText}>MISSÕES</Text>
            </View>
          </View>

          <View style={styles.greeting}>
            <Text style={styles.eyebrow}>MISSÕES DIÁRIAS</Text>
            <Text style={styles.title}>Tarefas do dia</Text>
            <Text style={styles.subtitle}>
              Organize o que importa e acompanhe seu progresso.
            </Text>
          </View>

          <GlassSurface style={styles.dateCard}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Ver tarefas do dia anterior"
              onPress={() => setSelectedDate(shiftDate(selectedDate, -1))}
              style={({ pressed }) => [
                styles.dateArrow,
                pressed && styles.pressed,
              ]}
            >
              <ChevronLeft color={colors.gold} size={20} />
            </Pressable>
            <View style={styles.dateCopy}>
              <Text style={styles.dateEyebrow}>CICLO DE HOJE</Text>
              <Text accessibilityLiveRegion="polite" style={styles.dateLabel}>
                {getDateLabel(selectedDate, todayKey)}
              </Text>
            </View>
            {selectedDate === todayKey ? (
              <View style={styles.dateArrowPlaceholder} />
            ) : (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Ver tarefas do próximo dia"
                onPress={() => setSelectedDate(shiftDate(selectedDate, 1))}
                style={({ pressed }) => [
                  styles.dateArrow,
                  pressed && styles.pressed,
                ]}
              >
                <ChevronRight color={colors.gold} size={20} />
              </Pressable>
            )}
          </GlassSurface>

          {selectedDate !== todayKey ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => setSelectedDate(todayKey)}
              style={({ pressed }) => [
                styles.todayButton,
                pressed && styles.pressed,
              ]}
            >
              <RotateCcw color={colors.gold} size={13} />
              <Text style={styles.todayButtonText}>Voltar para hoje</Text>
            </Pressable>
          ) : null}

          <GlassSurface style={styles.addCard}>
            <Text style={styles.sectionEyebrow}>NOVA MISSÃO</Text>
            <View style={styles.inputRow}>
              <TextInput
                accessibilityLabel="Nova tarefa"
                autoCapitalize="sentences"
                autoCorrect
                editable={!isSaving && !isLoading}
                maxLength={maximumTodoTitleLength}
                onChangeText={(value) => {
                  setTitleInput(value);
                  setActionError(null);
                }}
                onSubmitEditing={() => void handleAddTodo()}
                placeholder="Qual é o próximo objetivo?"
                placeholderTextColor={colors.textMuted}
                returnKeyType="done"
                style={styles.input}
                value={titleInput}
              />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Adicionar tarefa"
                accessibilityState={{
                  disabled: isSaving || isLoading || !titleInput.trim(),
                }}
                disabled={isSaving || isLoading || !titleInput.trim()}
                onPress={() => void handleAddTodo()}
                style={({ pressed }) => [
                  styles.addButton,
                  (isSaving || isLoading || !titleInput.trim()) &&
                    styles.disabledButton,
                  pressed && styles.pressed,
                ]}
              >
                <Plus color={colors.background} size={19} />
              </Pressable>
            </View>
            {templateError ? (
              <Text accessibilityLiveRegion="polite" style={styles.errorText}>
                {templateError}
              </Text>
            ) : null}
          </GlassSurface>

          <GlassSurface style={styles.routineCard}>
            <Text style={styles.sectionEyebrow}>ROTINA DIÁRIA</Text>
            <Text style={styles.routineDescription}>
              Tarefas recorrentes são adicionadas automaticamente a cada dia.
            </Text>
            <View style={styles.inputRow}>
              <TextInput
                accessibilityLabel="Nome da rotina diária"
                autoCapitalize="sentences"
                autoCorrect
                editable={!isSaving && !isLoading}
                maxLength={maximumTodoTitleLength}
                onChangeText={(value) => {
                  if (templateDraft) {
                    setTemplateDraft({ ...templateDraft, title: value });
                  } else {
                    setTemplateInput(value);
                  }
                  setActionError(null);
                }}
                onSubmitEditing={() => void handleSaveTemplate()}
                placeholder="Ex.: Estudar inglês"
                placeholderTextColor={colors.textMuted}
                returnKeyType="done"
                style={styles.input}
                value={templateDraft?.title ?? templateInput}
              />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={
                  templateDraft ? 'Salvar alteração da rotina' : 'Adicionar rotina diária'
                }
                disabled={
                  isSaving ||
                  isLoading ||
                  !(templateDraft?.title ?? templateInput).trim()
                }
                onPress={() => void handleSaveTemplate()}
                style={({ pressed }) => [
                  styles.addButton,
                  (isSaving ||
                    isLoading ||
                    !(templateDraft?.title ?? templateInput).trim()) &&
                    styles.disabledButton,
                  pressed && styles.pressed,
                ]}
              >
                <Plus color={colors.background} size={19} />
              </Pressable>
            </View>
            {templateDraft ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => setTemplateDraft(null)}
                style={styles.cancelEditButton}
              >
                <Text style={styles.cancelEditText}>Cancelar edição</Text>
              </Pressable>
            ) : null}
            {templates.length > 0 ? (
              <View style={styles.routineList}>
                {templates.map((template, index) => (
                  <View key={template.id}>
                    {index > 0 ? <View style={styles.divider} /> : null}
                    <View style={styles.routineRow}>
                      <View style={styles.routineCopy}>
                        <Text style={styles.routineTitle}>{template.title}</Text>
                        <Text style={styles.routineStatus}>
                          {template.isActive ? 'Todos os dias' : 'Pausada'}
                        </Text>
                      </View>
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`Editar rotina ${template.title}`}
                        disabled={isSaving}
                        onPress={() =>
                          setTemplateDraft({
                            id: template.id,
                            title: template.title,
                          })
                        }
                        style={({ pressed }) => [
                          styles.routineAction,
                          pressed && styles.pressed,
                        ]}
                      >
                        <Pencil color={colors.gold} size={15} />
                      </Pressable>
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`${template.isActive ? 'Pausar' : 'Retomar'} rotina ${template.title}`}
                        disabled={isSaving}
                        onPress={() =>
                          void handleTemplateActive(
                            template.id,
                            !template.isActive,
                          )
                        }
                        style={({ pressed }) => [
                          styles.routineAction,
                          pressed && styles.pressed,
                        ]}
                      >
                        {template.isActive ? (
                          <Pause color={colors.textMuted} size={15} />
                        ) : (
                          <Play color={colors.cyan} size={15} />
                        )}
                      </Pressable>
                    </View>
                  </View>
                ))}
              </View>
            ) : null}
            {actionError ? (
              <Text accessibilityLiveRegion="polite" style={styles.errorText}>
                {actionError}
              </Text>
            ) : null}
          </GlassSurface>

          <GlassSurface style={styles.progressCard}>
            <View style={styles.progressHeading}>
              <View style={styles.progressIcon}>
                <ListChecks color={colors.gold} size={17} />
              </View>
              <View style={styles.progressCopy}>
                <Text style={styles.sectionEyebrow}>ENERGIA DO DIA</Text>
                <Text style={styles.progressTitle}>
                  {completedCount} de {todos.length} concluídas
                </Text>
              </View>
              <Text style={styles.progressValue}>
                {Math.round(progress * 100)}%
              </Text>
            </View>
            <View
              accessibilityLabel={`Progresso das tarefas: ${Math.round(progress * 100)} por cento`}
              accessibilityRole="progressbar"
              accessibilityValue={{ min: 0, max: 100, now: Math.round(progress * 100) }}
              style={styles.progressTrack}
            >
              <View
                style={[styles.progressFill, { width: `${progress * 100}%` }]}
              />
            </View>
          </GlassSurface>

          <View style={styles.listHeading}>
            <View>
              <Text style={styles.sectionEyebrow}>REGISTROS DO CICLO</Text>
              <Text style={styles.listTitle}>Sua lista</Text>
            </View>
            <View style={styles.taskCount}>
              <Text style={styles.taskCountText}>{todos.length}</Text>
            </View>
          </View>

          {loadError ? (
            <GlassSurface style={styles.messageCard}>
              <Text style={styles.errorText}>{loadError}</Text>
              <Pressable
                accessibilityRole="button"
                onPress={reloadTodos}
                style={({ pressed }) => [
                  styles.retryButton,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.retryText}>Tentar novamente</Text>
              </Pressable>
            </GlassSurface>
          ) : isLoading ? (
            <GlassSurface style={styles.messageCard}>
              <Text style={styles.messageText}>Carregando tarefas...</Text>
            </GlassSurface>
          ) : todos.length === 0 ? (
            <GlassSurface style={styles.emptyCard}>
              <View style={styles.emptyIcon}>
                <ListChecks color={colors.gold} size={21} />
              </View>
              <Text style={styles.emptyTitle}>Sua lista está livre</Text>
              <Text style={styles.emptyText}>
                Adicione uma tarefa e dê o primeiro passo no seu dia.
              </Text>
            </GlassSurface>
          ) : (
            <GlassSurface style={styles.taskList}>
              {todos.map((todo, index) => (
                <View key={todo.id}>
                  {index > 0 ? <View style={styles.divider} /> : null}
                  <View style={styles.taskRow}>
                    <Pressable
                      accessibilityRole="checkbox"
                      accessibilityLabel={`Marcar ${todo.title} como ${todo.isCompleted ? 'pendente' : 'concluída'}`}
                      accessibilityState={{ checked: todo.isCompleted }}
                      disabled={isSaving}
                      onPress={() =>
                        void handleToggleTodo(todo.id, !todo.isCompleted)
                      }
                      style={({ pressed }) => [
                        styles.checkbox,
                        todo.isCompleted && styles.checkboxCompleted,
                        pressed && styles.pressed,
                      ]}
                    >
                      {todo.isCompleted ? (
                        <Check color={colors.background} size={14} />
                      ) : null}
                    </Pressable>
                    <Text
                      style={[
                        styles.taskTitle,
                        todo.isCompleted && styles.taskTitleCompleted,
                      ]}
                    >
                      {todo.title}
                    </Text>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Excluir tarefa ${todo.title}`}
                      disabled={isSaving}
                      onPress={() => void handleRemoveTodo(todo.id)}
                      style={({ pressed }) => [
                        styles.deleteButton,
                        pressed && styles.pressed,
                      ]}
                    >
                      <Trash2 color={colors.textMuted} size={16} />
                    </Pressable>
                  </View>
                </View>
              ))}
            </GlassSurface>
          )}

          <View style={styles.footer}>
            <Text style={styles.footerText}>UM DIA DE CADA VEZ</Text>
            <View style={styles.footerLine} />
            <Text style={styles.footerVersion}>ARKA</Text>
          </View>
        </ScrollView>
        <BottomNavigation activeTab="todo" />
      </SafeAreaView>
    </GlassCanvas>
  );
}

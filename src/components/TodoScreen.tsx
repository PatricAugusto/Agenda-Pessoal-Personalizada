import { useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Pause,
  Pencil,
  Plus,
  Play,
  Trash2,
} from 'lucide-react-native';
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { formatDateKey, parseDateKey } from '../lib/appointments';
import { useTodos } from '../providers/TodosProvider';
import { styles } from '../styles/todo.styles';
import { colors } from '../theme/colors';
import { SegmentBar } from './ui/SegmentBar';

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
    renameTodo,
    removeTodoTemplate,
    setTodoTemplateActive,
    updateTodoTemplate,
    reloadTodos,
  } = useTodos();
  const [titleInput, setTitleInput] = useState('');
  const [todoDraft, setTodoDraft] = useState<{
    id: string;
    title: string;
  } | null>(null);
  const [templateInput, setTemplateInput] = useState('');
  const [templateDraft, setTemplateDraft] = useState<{
    id: string;
    title: string;
  } | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [templateError, setTemplateError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isRoutineOpen, setIsRoutineOpen] = useState(false);

  const todayKey = formatDateKey(new Date());
  const completedCount = todos.filter((todo) => todo.isCompleted).length;
  const progress = todos.length === 0 ? 0 : completedCount / todos.length;

  // O rascunho só vale enquanto a tarefa editada está na lista exibida.
  const editingTodo = todos.some((todo) => todo.id === todoDraft?.id)
    ? todoDraft
    : null;
  const todoInput = editingTodo?.title ?? titleInput;

  async function handleSaveTodo() {
    setActionError(null);
    setIsSaving(true);
    try {
      if (editingTodo) {
        await renameTodo(editingTodo.id, editingTodo.title);
        setTodoDraft(null);
      } else {
        await addTodo(titleInput);
        setTitleInput('');
      }
    } catch (error) {
      console.error('Não foi possível salvar a tarefa.', error);
      setActionError(
        error instanceof Error
          ? error.message
          : 'Não foi possível salvar a tarefa. Tente novamente.',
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

  async function handleRemoveTemplate(templateId: string) {
    setTemplateError(null);
    setIsSaving(true);
    try {
      await removeTodoTemplate(templateId);
      if (templateDraft?.id === templateId) {
        setTemplateDraft(null);
      }
    } catch (error) {
      console.error('Não foi possível excluir a rotina diária.', error);
      setTemplateError('Não foi possível excluir a rotina. Tente novamente.');
    } finally {
      setIsSaving(false);
    }
  }

  function confirmTemplateRemoval(templateId: string, title: string) {
    const warning =
      'As tarefas pendentes de hoje em diante serão removidas. O histórico é mantido.';

    if (Platform.OS === 'web') {
      if (globalThis.confirm(`Excluir a rotina "${title}"? ${warning}`)) {
        void handleRemoveTemplate(templateId);
      }
      return;
    }

    Alert.alert('Excluir rotina', `Deseja excluir "${title}"? ${warning}`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: () => void handleRemoveTemplate(templateId),
      },
    ]);
  }

  const dateText = getDateLabel(selectedDate, todayKey);
  const addDisabled = isSaving || isLoading || !todoInput.trim();
  const routineDisabled =
    isSaving || isLoading || !(templateDraft?.title ?? templateInput).trim();

  return (
    <View style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View
          accessibilityLabel={`Progresso das tarefas: ${Math.round(progress * 100)} por cento`}
          accessibilityRole="progressbar"
          accessibilityValue={{ min: 0, max: 100, now: Math.round(progress * 100) }}
        >
          <View style={styles.scoreRow}>
            <Text style={styles.score}>
              {completedCount}/{todos.length}
            </Text>
            <Text style={styles.scoreLabel}>feitas</Text>
          </View>
          <SegmentBar progress={progress} segments={todos.length || 1} />
        </View>

        <View style={styles.dateRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Ver tarefas do dia anterior"
            onPress={() => setSelectedDate(shiftDate(selectedDate, -1))}
            style={styles.dateArrow}
          >
            <ChevronLeft color={colors.text} size={20} />
          </Pressable>
          <Text accessibilityLiveRegion="polite" style={styles.dateLabel}>
            {dateText}
          </Text>
          {selectedDate === todayKey ? (
            <View style={styles.dateArrow} />
          ) : (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Ver tarefas do próximo dia"
              onPress={() => setSelectedDate(shiftDate(selectedDate, 1))}
              style={styles.dateArrow}
            >
              <ChevronRight color={colors.text} size={20} />
            </Pressable>
          )}
        </View>
        {selectedDate !== todayKey ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => setSelectedDate(todayKey)}
            style={styles.todayButton}
          >
            <Text style={styles.todayButtonText}>Voltar para hoje</Text>
          </Pressable>
        ) : null}

        <View style={styles.inputRow}>
          <TextInput
            accessibilityLabel={editingTodo ? 'Nome da tarefa' : 'Nova tarefa'}
            autoCapitalize="sentences"
            autoCorrect
            editable={!isSaving && !isLoading}
            maxLength={maximumTodoTitleLength}
            onChangeText={(value) => {
              if (editingTodo) {
                setTodoDraft({ ...editingTodo, title: value });
              } else {
                setTitleInput(value);
              }
              setActionError(null);
            }}
            onSubmitEditing={() => void handleSaveTodo()}
            placeholder="Nova tarefa"
            placeholderTextColor={colors.textMuted}
            returnKeyType="done"
            style={styles.input}
            value={todoInput}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              editingTodo ? 'Salvar alteração da tarefa' : 'Adicionar tarefa'
            }
            accessibilityState={{ disabled: addDisabled }}
            disabled={addDisabled}
            onPress={() => void handleSaveTodo()}
            style={[styles.addButton, addDisabled && styles.disabledButton]}
          >
            {editingTodo ? (
              <Check color={colors.accentInk} size={22} />
            ) : (
              <Plus color={colors.accentInk} size={22} />
            )}
          </Pressable>
        </View>
        {editingTodo ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              setTodoDraft(null);
              setActionError(null);
            }}
            style={styles.cancelEditButton}
          >
            <Text style={styles.cancelEditText}>Cancelar edição</Text>
          </Pressable>
        ) : null}
        {actionError ? (
          <Text accessibilityLiveRegion="polite" style={styles.errorText}>
            {actionError}
          </Text>
        ) : null}

        {loadError ? (
          <>
            <Text style={styles.errorText}>{loadError}</Text>
            <Pressable accessibilityRole="button" onPress={reloadTodos}>
              <Text style={styles.retryText}>Tentar novamente</Text>
            </Pressable>
          </>
        ) : isLoading ? (
          <Text style={styles.messageText}>Carregando tarefas...</Text>
        ) : todos.length === 0 ? (
          <Text style={styles.messageText}>Sua lista está livre</Text>
        ) : (
          todos.map((todo) => (
            <View key={todo.id} style={styles.taskRow}>
              <Pressable
                accessibilityRole="checkbox"
                accessibilityLabel={`Marcar ${todo.title} como ${todo.isCompleted ? 'pendente' : 'concluída'}`}
                accessibilityState={{ checked: todo.isCompleted }}
                disabled={isSaving}
                hitSlop={10}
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
                  <Check color={colors.accentInk} size={14} />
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
                accessibilityLabel={`Editar tarefa ${todo.title}`}
                disabled={isSaving}
                onPress={() => {
                  setTodoDraft({ id: todo.id, title: todo.title });
                  setActionError(null);
                }}
                style={({ pressed }) => [
                  styles.rowAction,
                  pressed && styles.pressed,
                ]}
              >
                <Pencil color={colors.textMuted} size={16} />
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Excluir tarefa ${todo.title}`}
                disabled={isSaving}
                onPress={() => void handleRemoveTodo(todo.id)}
                style={styles.rowAction}
              >
                <Trash2 color={colors.dimmed} size={16} />
              </Pressable>
            </View>
          ))
        )}

        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: isRoutineOpen }}
          onPress={() => setIsRoutineOpen((open) => !open)}
          style={styles.routineToggle}
        >
          <Text style={styles.routineToggleText}>
            {templates.length > 0
              ? `Rotinas diárias (${templates.length})`
              : 'Criar rotina diária'}
          </Text>
        </Pressable>

        {isRoutineOpen ? (
          <View>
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
                placeholder="Repetir todos os dias"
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
                disabled={routineDisabled}
                onPress={() => void handleSaveTemplate()}
                style={[styles.addButton, routineDisabled && styles.disabledButton]}
              >
                <Plus color={colors.accentInk} size={22} />
              </Pressable>
            </View>
            {templateError ? (
              <Text accessibilityLiveRegion="polite" style={styles.errorText}>
                {templateError}
              </Text>
            ) : null}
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
              {templates.map((template) => (
                <View key={template.id}>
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
                        styles.rowAction,
                        pressed && styles.pressed,
                      ]}
                    >
                      <Pencil color={colors.textMuted} size={16} />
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
                        styles.rowAction,
                        pressed && styles.pressed,
                      ]}
                    >
                      {template.isActive ? (
                        <Pause color={colors.textMuted} size={15} />
                      ) : (
                        <Play color={colors.accent} size={15} />
                      )}
                    </Pressable>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Excluir rotina ${template.title}`}
                      disabled={isSaving}
                      onPress={() =>
                        confirmTemplateRemoval(template.id, template.title)
                      }
                      style={({ pressed }) => [
                        styles.rowAction,
                        pressed && styles.pressed,
                      ]}
                    >
                      <Trash2 color={colors.dimmed} size={16} />
                    </Pressable>
                  </View>
                </View>
              ))}
            </View>
          ) : null}
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

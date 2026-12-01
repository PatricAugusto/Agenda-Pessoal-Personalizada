import { useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  ListChecks,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react-native';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { formatDateKey, parseDateKey } from '../lib/appointments';
import { useTodos } from '../providers/TodosProvider';
import { styles } from '../styles/todo.styles';
import { colors } from '../theme/colors';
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
    selectedDate,
    isLoading,
    loadError,
    setSelectedDate,
    addTodo,
    toggleTodo,
    removeTodo,
    reloadTodos,
  } = useTodos();
  const [titleInput, setTitleInput] = useState('');
  const [actionError, setActionError] = useState<string | null>(null);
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

  async function handleToggleTodo(todoId: string, isCompleted: boolean) {
    setActionError(null);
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
            <View>
              <Text style={styles.brand}>MIRAI</Text>
              <Text style={styles.brandCaption}>PERSONAL EVOLUTION</Text>
            </View>
            <View style={styles.todayBadge}>
              <View style={styles.statusDot} />
              <Text style={styles.todayBadgeText}>TO-DO</Text>
            </View>
          </View>

          <View style={styles.greeting}>
            <Text style={styles.eyebrow}>UM PASSO DE CADA VEZ</Text>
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
              <ChevronLeft color={colors.green} size={20} />
            </Pressable>
            <View style={styles.dateCopy}>
              <Text style={styles.dateEyebrow}>PLANEJAMENTO DIÁRIO</Text>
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
                <ChevronRight color={colors.green} size={20} />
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
              <RotateCcw color={colors.green} size={13} />
              <Text style={styles.todayButtonText}>Voltar para hoje</Text>
            </Pressable>
          ) : null}

          <GlassSurface style={styles.addCard}>
            <Text style={styles.sectionEyebrow}>NOVA TAREFA</Text>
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
                placeholder="O que você precisa fazer?"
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
            {actionError ? (
              <Text accessibilityLiveRegion="polite" style={styles.errorText}>
                {actionError}
              </Text>
            ) : null}
          </GlassSurface>

          <GlassSurface style={styles.progressCard}>
            <View style={styles.progressHeading}>
              <View style={styles.progressIcon}>
                <ListChecks color={colors.green} size={17} />
              </View>
              <View style={styles.progressCopy}>
                <Text style={styles.sectionEyebrow}>SEU PROGRESSO</Text>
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
              <Text style={styles.sectionEyebrow}>CHECKLIST</Text>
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
                <ListChecks color={colors.green} size={21} />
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
            <Text style={styles.footerVersion}>MIRAI</Text>
          </View>
        </ScrollView>
        <BottomNavigation activeTab="todo" />
      </SafeAreaView>
    </GlassCanvas>
  );
}

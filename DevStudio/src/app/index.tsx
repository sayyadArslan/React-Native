import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ActionSheet } from '@/components/ActionSheet';
import { AppBar } from '@/components/AppBar';
import { Button } from '@/components/Button';
import { IconButton } from '@/components/IconButton';
import { PromptModal } from '@/components/PromptModal';
import { Toast } from '@/components/Toast';
import { Colors, Radius } from '@/constants/theme';
import { TEMPLATES, TemplateId } from '@/constants/templates';
import { useToast } from '@/hooks/useToast';
import { timeAgo } from '@/utils/format';
import { createProject, deleteProject, listProjects, Project, renameProject } from '@/utils/storage';

export default function ProjectsScreen() {
  const router = useRouter();
  const toast = useToast();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [template, setTemplate] = useState<TemplateId>('starter');
  const [menu, setMenu] = useState<Project | null>(null);
  const [renaming, setRenaming] = useState<Project | null>(null);

  const refresh = useCallback(async () => {
    try { setProjects(await listProjects()); } finally { setLoading(false); }
  }, []);

  useFocusEffect(useCallback(() => { refresh(); }, [refresh]));

  const open = (name: string) => router.push({ pathname: '/editor', params: { project: name } });

  const onCreate = async (name: string) => {
    try {
      const created = await createProject(name, TEMPLATES[template].files);
      setCreating(false);
      await refresh();
      open(created);
    } catch (e: any) { toast.show(e.message ?? 'Could not create project'); }
  };

  const onRename = async (name: string) => {
    if (!renaming) return;
    try {
      await renameProject(renaming.name, name);
      setRenaming(null);
      refresh();
    } catch (e: any) { toast.show(e.message ?? 'Could not rename'); }
  };

  const onDelete = (p: Project) =>
    Alert.alert('Delete project', `Delete "${p.name}" and all its files? This cannot be undone.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => { await deleteProject(p.name); refresh(); } },
    ]);

  return (
    <SafeAreaView style={s.root} edges={['top', 'left', 'right']}>
      <AppBar
        title="DevStudio"
        subtitle="HTML · CSS · JavaScript · JSON"
        right={<IconButton name="settings-outline" label="Settings" onPress={() => router.push('/settings')} />}
      />

      {loading ? (
        <View style={s.center}><ActivityIndicator color={Colors.text} /></View>
      ) : (
        <FlatList
          data={projects}
          keyExtractor={(p) => p.name}
          contentContainerStyle={projects.length ? s.list : s.emptyWrap}
          ListEmptyComponent={
            <View style={s.empty}>
              <Ionicons name="folder-open-outline" size={44} color={Colors.muted} />
              <Text style={s.emptyTitle}>No projects yet</Text>
              <Text style={s.emptyText}>Create a project to start writing HTML, CSS and JavaScript.</Text>
              <Button title="New project" onPress={() => setCreating(true)} />
            </View>
          }
          renderItem={({ item }) => (
            <Pressable
              onPress={() => open(item.name)}
              onLongPress={() => setMenu(item)}
              style={({ pressed }) => [s.card, pressed && { backgroundColor: Colors.surface2 }]}
            >
              <Ionicons name="folder-outline" size={24} color={Colors.text} />
              <View style={{ flex: 1 }}>
                <Text style={s.name} numberOfLines={1}>{item.name}</Text>
                <Text style={s.meta}>{item.files} {item.files === 1 ? 'file' : 'files'} · {timeAgo(item.modified)}</Text>
              </View>
              <Pressable hitSlop={12} onPress={() => setMenu(item)} accessibilityLabel={`Actions for ${item.name}`}>
                <Ionicons name="ellipsis-horizontal" size={20} color={Colors.muted} />
              </Pressable>
            </Pressable>
          )}
        />
      )}

      {projects.length > 0 && (
        <Pressable style={s.fab} onPress={() => setCreating(true)} accessibilityLabel="New project">
          <Ionicons name="add" size={30} color={Colors.inverse} />
        </Pressable>
      )}

      <PromptModal
        visible={creating}
        title="New project"
        placeholder="my-website"
        confirmLabel="Create"
        onSubmit={onCreate}
        onCancel={() => setCreating(false)}
      >
        <View style={{ gap: 8 }}>
          {(Object.keys(TEMPLATES) as TemplateId[]).map((id) => {
            const on = template === id;
            return (
              <Pressable key={id} onPress={() => setTemplate(id)} style={[s.tpl, on && { backgroundColor: Colors.text }]}>
                <Ionicons name={on ? 'radio-button-on' : 'radio-button-off'} size={18} color={on ? Colors.inverse : Colors.muted} />
                <View>
                  <Text style={[s.tplName, on && { color: Colors.inverse }]}>{TEMPLATES[id].label}</Text>
                  <Text style={[s.tplHint, on && { color: '#444' }]}>{TEMPLATES[id].hint}</Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      </PromptModal>

      <PromptModal
        visible={!!renaming}
        title="Rename project"
        initialValue={renaming?.name ?? ''}
        confirmLabel="Rename"
        onSubmit={onRename}
        onCancel={() => setRenaming(null)}
      />

      <ActionSheet
        visible={!!menu}
        title={menu?.name}
        onClose={() => setMenu(null)}
        actions={menu ? [
          { label: 'Open', onPress: () => open(menu.name) },
          { label: 'Rename', onPress: () => setRenaming(menu) },
          { label: 'Delete', destructive: true, onPress: () => onDelete(menu) },
        ] : []}
      />
      <Toast message={toast.message} bottom={40} />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.bg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  list: { padding: 16, gap: 10, paddingBottom: 110 },
  emptyWrap: { flexGrow: 1, justifyContent: 'center' },
  empty: { alignItems: 'center', gap: 12, paddingHorizontal: 32 },
  emptyTitle: { color: Colors.text, fontSize: 20, fontWeight: '800' },
  emptyText: { color: Colors.muted, fontSize: 14, textAlign: 'center', lineHeight: 20, marginBottom: 8 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, borderRadius: Radius.md, borderWidth: 1, borderColor: Colors.border, backgroundColor: Colors.surface },
  name: { color: Colors.text, fontSize: 16, fontWeight: '700' },
  meta: { color: Colors.muted, fontSize: 12, marginTop: 2 },
  fab: { position: 'absolute', right: 20, bottom: 28, width: 60, height: 60, borderRadius: 30, backgroundColor: Colors.text, alignItems: 'center', justifyContent: 'center', elevation: 6 },
  tpl: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: Radius.sm, borderWidth: 1, borderColor: Colors.border },
  tplName: { color: Colors.text, fontSize: 15, fontWeight: '700' },
  tplHint: { color: Colors.muted, fontSize: 12 },
});
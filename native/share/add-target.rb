# يضيف «وسمي» لقائمة المشاركة بالآيفون (بعد الودجت)
begin; require 'xcodeproj'; rescue LoadError; system('gem install --user-install --no-document xcodeproj') or abort('xcodeproj'); Gem.clear_paths; require 'xcodeproj'; end
require 'fileutils'
P='ios/App/App.xcodeproj'; D='ios/App/WasmiShare'
FileUtils.mkdir_p(D); FileUtils.cp(%w[ShareVC.swift Info.plist].map{|f| "share/#{f}"}, D)
pr=Xcodeproj::Project.open(P); app=pr.targets.find{|t| t.name=='App'} or abort('App?')
exit 0 if pr.targets.any?{|t| t.name=='WasmiShare'}
w=pr.new_target(:app_extension,'WasmiShare',:ios,'16.0',nil,:swift)
g=pr.main_group.new_group('WasmiShare','WasmiShare')
r=g.new_file('ShareVC.swift'); w.source_build_phase.add_file_reference(r); g.new_file('Info.plist')
# فتح التطبيق من الإضافة يحتاج APPLICATION_EXTENSION_API_ONLY=NO
w.build_configurations.each{|c| c.build_settings.merge!('PRODUCT_BUNDLE_IDENTIFIER'=>'com.wasmii.app.share','PRODUCT_NAME'=>'WasmiShare','INFOPLIST_FILE'=>'WasmiShare/Info.plist','GENERATE_INFOPLIST_FILE'=>'NO','SWIFT_VERSION'=>'5.0','TARGETED_DEVICE_FAMILY'=>'1','IPHONEOS_DEPLOYMENT_TARGET'=>'16.0','SKIP_INSTALL'=>'YES','APPLICATION_EXTENSION_API_ONLY'=>'NO','MARKETING_VERSION'=>'1.0','CURRENT_PROJECT_VERSION'=>'1','CODE_SIGN_STYLE'=>'Automatic','LD_RUNPATH_SEARCH_PATHS'=>['$(inherited)','@executable_path/Frameworks','@executable_path/../../Frameworks'])}
app.add_dependency(w)
ph=app.copy_files_build_phases.find{|x| x.symbol_dst_subfolder_spec==:plug_ins} || app.new_copy_files_build_phase('Embed Foundation Extensions').tap{|x| x.symbol_dst_subfolder_spec=:plug_ins}
bf=ph.add_file_reference(w.product_reference); bf.settings={'ATTRIBUTES'=>['RemoveHeadersOnCopy']}
pr.save; puts "share target OK: #{pr.targets.map(&:name).join(', ')}"
